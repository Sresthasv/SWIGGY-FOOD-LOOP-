from flask import Blueprint, request, jsonify
from models import db, Student, Container, Transaction
import qrcode
import os
import uuid

containers_bp = Blueprint("containers", __name__)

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
    os.makedirs("qr_codes", exist_ok=True)

    qr_path = f"qr_codes/{code}.png"
    qrcode.make(code).save(qr_path)

   container = Container(
    container_code=code,
    student_id=student.id,
    qr_code=qr_path,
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

    return jsonify({
        "message": "Container issued successfully",
        "container_code": code,
        "qr_code": qr_path
    }), 201


@containers_bp.route("/containers/verify/<string:code>", methods=["GET"])
def verify_container(code):
    container = Container.query.filter_by(container_code=code).first()

    if not container:
        return jsonify({"valid": False, "message": "Invalid QR code"}), 404

    return jsonify({
        "valid": True,
        "container_code": code,
        "status": container.status,
        "student_id": container.student_id
    })


@containers_bp.route("/containers/<string:code>/status", methods=["PUT"])
def update_status(code):
    data = request.get_json(silent=True) or {}
    new_status = data.get("status")

    allowed_statuses = [
        "Issued", "In Use", "Returned",
        "Sanitized", "Ready for Reuse"
    ]

    if new_status not in allowed_statuses:
        return jsonify({"error": "Invalid status"}), 400

    container = Container.query.filter_by(container_code=code).first()
    if not container:
        return jsonify({"error": "Container not found"}), 404

valid_transitions = {
    "Issued": ["In Use"],
    "In Use": ["Returned"],
    "Returned": ["Sanitized"],
    "Sanitized": ["Ready for Reuse"],
    "Ready for Reuse": ["Issued"]
}

if new_status not in valid_transitions.get(container.status, []):
    return jsonify({
        "error": f"Cannot change status from {container.status} to {new_status}"
    }), 400

container.status = new_status
    db.session.add(Transaction(
        container_id=container.id,
        action=new_status
    ))
    db.session.commit()

    return jsonify({
        "message": "Status updated successfully",
        "container_code": code,
        "status": new_status
    })


@containers_bp.route("/containers", methods=["GET"])
def get_containers():
    containers = Container.query.all()

    return jsonify([
        {
            "id": c.id,
            "container_code": c.container_code,
            "student_id": c.student_id,
            "order_id": c.order_id,
            "status": c.status,
            "qr_code": c.qr_code
        }
        for c in containers
    ])
