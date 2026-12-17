
from flask import Blueprint, request, jsonify, send_from_directory, current_app
from models import db, Student, Container, Transaction
import qrcode
import os
import uuid

containers_bp = Blueprint("containers", __name__)


# Issue a new container to a student
@containers_bp.route("/containers/issue", methods=["POST"])
def issue_container():
    data = request.get_json(silent=True) or {}

    student_id = data.get("student_id")
    order_id = data.get("order_id")

    if not student_id:
        return jsonify({"error": "Student ID is required"}), 400

    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    code = "FL-" + uuid.uuid4().hex[:8].upper()

    qr_folder = os.path.join(current_app.root_path, "qr_codes")
    os.makedirs(qr_folder, exist_ok=True)

    qr_filename = f"{code}.png"
    full_path = os.path.join(qr_folder, qr_filename)

    try:
        qrcode.make(code).save(full_path)

        container = Container(
            container_code=code,
            student_id=student.id,
            qr_code=f"qr_codes/{qr_filename}",
            status="Issued",
            order_id=order_id
        )

        db.session.add(container)
        db.session.flush()

        db.session.add(Transaction(
            container_id=container.id,
            action="Issued"
        ))

        db.session.commit()

    except Exception:
        db.session.rollback()

        if os.path.exists(full_path):
            os.remove(full_path)

        current_app.logger.exception("Container issuance failed")

        return jsonify({
            "error": "Container issuance failed"
        }), 500

    return jsonify({
        "message": "Container issued successfully",
        "container_code": code,
        "qr_code": f"qr_codes/{qr_filename}",
        "qr_url": request.host_url.rstrip("/") + f"/qr_codes/{qr_filename}",
        "status": "Issued"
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
        "container_code": container.container_code,
        "status": container.status,
        "student_id": container.student_id,
        "order_id": container.order_id
    }), 200


# Update container status
@containers_bp.route("/containers/<string:code>/status", methods=["PUT"])
def update_status(code):
    data = request.get_json(silent=True) or {}

    new_status = data.get("status")

    allowed_statuses = [
        "Issued",
        "In Use",
        "Returned",
        "Sanitized",
        "Ready for Reuse"
    ]

    if new_status not in allowed_statuses:
        return jsonify({
            "error": "Invalid status"
        }), 400

    container = Container.query.filter_by(
        container_code=code.strip().upper()
    ).first()

    if not container:
        return jsonify({
            "error": "Container not found"
        }), 404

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

    try:
        container.status = new_status

        db.session.add(Transaction(
            container_id=container.id,
            action=new_status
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
        "status": container.status
    }), 200


# Get all containers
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
        return jsonify({
            "error": "Student not found"
        }), 404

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
            "qr_code": c.qr_code,
            "qr_url": (
                request.host_url.rstrip("/") + f"/{c.qr_code}"
                if c.qr_code else None
            )
        }
        for c in containers
    ]), 200
