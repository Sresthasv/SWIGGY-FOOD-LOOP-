
from flask import Blueprint, request, jsonify, send_from_directory, current_app
from models import db, Student, Container, Transaction, CollectionPoint
import qrcode
import os
import uuid

containers_bp = Blueprint("containers", __name__)


def generate_qr_code(code):
    """Generate and save a QR image for a container."""
    qr_folder = os.path.join(current_app.root_path, "qr_codes")
    os.makedirs(qr_folder, exist_ok=True)

    filename = f"{code}.png"
    full_path = os.path.join(qr_folder, filename)

    qrcode.make(code).save(full_path)

    return f"qr_codes/{filename}"


# Register a new reusable container in admin inventory
@containers_bp.route("/containers/register", methods=["POST"])
def register_container():
    data = request.get_json(silent=True) or {}

    code = data.get("container_code", "").strip().upper()

    if not code:
        return jsonify({"error": "Container code is required"}), 400

    existing = Container.query.filter_by(
        container_code=code
    ).first()

    if existing:
        return jsonify({"error": "Container already registered"}), 409

    qr_path = None

    try:
        qr_path = generate_qr_code(code)

        container = Container(
            container_code=code,
            status="Ready for Reuse",
            qr_code=qr_path
        )

        db.session.add(container)
        db.session.flush()

        db.session.add(Transaction(
            container_id=container.id,
            action="Ready for Reuse"
        ))

        db.session.commit()

    except Exception:
        db.session.rollback()

        if qr_path:
            full_path = os.path.join(current_app.root_path, qr_path)
            if os.path.exists(full_path):
                os.remove(full_path)

        current_app.logger.exception("Container registration failed")

        return jsonify({
            "error": "Container registration failed"
        }), 500

    return jsonify({
        "message": "Container registered successfully",
        "id": container.id,
        "container_code": code,
        "status": container.status,
        "qr_code": qr_path,
        "qr_url": request.host_url.rstrip("/") + f"/{qr_path}"
    }), 201


# Issue a container to a student after an order is recorded
@containers_bp.route("/containers/issue", methods=["POST"])
def issue_container():
    data = request.get_json(silent=True) or {}

    student_id = data.get("student_id")
    order_id = data.get("order_id")
    container_code = data.get("container_code")

    if not student_id:
        return jsonify({"error": "Student ID is required"}), 400

    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    # Use a supplied inventory container or generate a new code.
    if container_code:
        container = Container.query.filter_by(
            container_code=container_code.strip().upper()
        ).first()

        if not container:
            return jsonify({"error": "Container not found in inventory"}), 404

        if container.status != "Ready for Reuse":
            return jsonify({
                "error": "Container is not available for issuance"
            }), 400

        if container.student_id is not None:
            return jsonify({
                "error": "Container is already assigned"
            }), 409

        qr_path = container.qr_code

    else:
        code = "FL-" + uuid.uuid4().hex[:8].upper()

        try:
            qr_path = generate_qr_code(code)

            container = Container(
                container_code=code,
                qr_code=qr_path,
                status="Ready for Reuse"
            )

            db.session.add(container)
            db.session.flush()

        except Exception:
            db.session.rollback()
            current_app.logger.exception("Container creation failed")
            return jsonify({"error": "Container creation failed"}), 500

    try:
        container.student_id = student.id
        container.order_id = order_id
        container.status = "Issued"

        db.session.add(Transaction(
            container_id=container.id,
            action="Issued"
        ))

        db.session.commit()

    except Exception:
        db.session.rollback()
        current_app.logger.exception("Container issuance failed")
        return jsonify({"error": "Container issuance failed"}), 500

    return jsonify({
        "message": "Container issued successfully",
        "id": container.id,
        "container_code": container.container_code,
        "qr_code": qr_path,
        "qr_url": (
            request.host_url.rstrip("/") + f"/{qr_path}"
            if qr_path else None
        ),
        "status": container.status,
        "student_id": container.student_id,
        "order_id": container.order_id
    }), 201


# Serve QR code image
@containers_bp.route("/qr_codes/<string:filename>", methods=["GET"])
def get_qr_code(filename):
    qr_folder = os.path.join(current_app.root_path, "qr_codes")
    return send_from_directory(qr_folder, filename)


# Verify a container QR code
@containers_bp.route("/containers/verify/<string:code>", methods=["GET"])
def verify_container(code):
    code = code.strip().upper()

    container = Container.query.filter_by(
        container_code=code
    ).first()

    if not container:
        return jsonify({
            "valid": False,
            "message": "Invalid QR code"
        }), 404

    return jsonify({
        "valid": True,
        "id": container.id,
        "container_code": container.container_code,
        "status": container.status,
        "student_id": container.student_id,
        "order_id": container.order_id,
        "point_id": container.point_id
    }), 200


# Update container status and record collection point on return
@containers_bp.route("/containers/<string:code>/status", methods=["PUT"])
def update_status(code):
    data = request.get_json(silent=True) or {}

    new_status = data.get("status")
    point_id = data.get("point_id")
    student_id = data.get("student_id")
    order_id = data.get("order_id")

    allowed_statuses = [
        "Issued",
        "In Use",
        "Returned",
        "Sanitized",
        "Ready for Reuse"
    ]

    if new_status not in allowed_statuses:
        return jsonify({"error": "Invalid status"}), 400

    container = Container.query.filter_by(
        container_code=code.strip().upper()
    ).first()

    if not container:
        return jsonify({"error": "Container not found"}), 404

    valid_transitions = {
        "Issued": ["In Use", "Returned"],
        "In Use": ["Returned"],
        "Returned": ["Sanitized"],
        "Sanitized": ["Ready for Reuse"],
        "Ready for Reuse": ["Issued"]
    }

    if new_status not in valid_transitions.get(container.status, []):
        return jsonify({
            "error": (
                f"Cannot change status from "
                f"{container.status} to {new_status}"
            )
        }), 400

    selected_point = None

    if new_status == "Returned":
        if not point_id:
            return jsonify({
                "error": "Collection point is required for a return"
            }), 400

        selected_point = db.session.get(CollectionPoint, point_id)

        if not selected_point or not selected_point.active:
            return jsonify({
                "error": "Choose a valid, active collection point"
            }), 400

    if new_status == "Issued":
        if not student_id:
            return jsonify({
                "error": "Student ID is required to issue a container"
            }), 400

        student = db.session.get(Student, student_id)

        if not student:
            return jsonify({"error": "Student not found"}), 404

        container.student_id = student.id
        container.order_id = order_id

        if new_status == "Ready for Reuse":
            container.student_id = None
            container.order_id = None

    try:
        container.status = new_status

        if selected_point:
            container.point_id = selected_point.id

        db.session.add(Transaction(
            container_id=container.id,
            action=new_status,
            point_id=selected_point.id if selected_point else None
        ))

        db.session.commit()

    except Exception:
        db.session.rollback()
        current_app.logger.exception("Container status update failed")

        return jsonify({
            "error": "Container status update failed"
        }), 500

    return jsonify({
        "message": "Status updated successfully",
        "container_code": container.container_code,
        "status": container.status,
        "point_id": container.point_id
    }), 200


# Get all containers for admin dashboard
@containers_bp.route("/containers", methods=["GET"])
def get_containers():
    containers = Container.query.order_by(
        Container.id.desc()
    ).all()

    return jsonify([
        {
            "id": c.id,
            "container_code": c.container_code,
            "student_id": c.student_id,
            "order_id": c.order_id,
            "status": c.status,
            "point_id": c.point_id,
            "qr_code": c.qr_code,
            "qr_url": (
                request.host_url.rstrip("/") + f"/{c.qr_code}"
                if c.qr_code else None
            )
        }
        for c in containers
    ]), 200


# Get containers belonging to a particular student
@containers_bp.route(
    "/students/<int:student_id>/containers",
    methods=["GET"]
)
def get_student_containers(student_id):
    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    containers = Container.query.filter_by(
        student_id=student_id
    ).order_by(Container.id.desc()).all()

    return jsonify([
        {
            "id": c.id,
            "container_code": c.container_code,
            "student_id": c.student_id,
            "order_id": c.order_id,
            "status": c.status,
            "point_id": c.point_id,
            "qr_code": c.qr_code,
            "qr_url": (
                request.host_url.rstrip("/") + f"/{c.qr_code}"
                if c.qr_code else None
            )
        }
        for c in containers
    ]), 200
