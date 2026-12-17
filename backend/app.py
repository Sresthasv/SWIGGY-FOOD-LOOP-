from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from models import db, Student, Container, Transaction
import qrcode
import os
import uuid

app = Flask(__name__)
CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///foodloop.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

QR_FOLDER = os.path.join(app.root_path, "qr_codes")
os.makedirs(QR_FOLDER, exist_ok=True)

with app.app_context():
    db.create_all()


# HOME API
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to Swiggy FoodLoop Backend!",
        "status": "Running"
    })


# STUDENT REGISTRATION API
@app.route("/students", methods=["POST"])
def add_student():
    data = request.get_json(silent=True) or {}

    name = data.get("name")
    email = data.get("email")

    if not name or not email:
        return jsonify({"error": "Name and email are required"}), 400

    email = email.strip().lower()
    existing = Student.query.filter_by(email=email).first()

    if existing:
        return jsonify({"error": "Email already registered"}), 409

    student = Student(
        name=name.strip(),
        email=email
    )

    db.session.add(student)
    db.session.commit()

    return jsonify({
        "message": "Student registered successfully",
        "student_id": student.id
    }), 201


# VIEW STUDENTS API
@app.route("/students", methods=["GET"])
def get_students():
    students = Student.query.all()

    return jsonify([
        {
            "id": s.id,
            "name": s.name,
            "email": s.email
        }
        for s in students
    ])


# ISSUE CONTAINER AND GENERATE QR CODE
@app.route("/containers/issue", methods=["POST"])
def issue_container():
    data = request.get_json(silent=True) or {}
    student_id = data.get("student_id")

    if not student_id:
        return jsonify({"error": "Student ID is required"}), 400

    try:
        student_id = int(student_id)
    except (TypeError, ValueError):
        return jsonify({"error": "Student ID must be a number"}), 400

    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    code = "FL-" + uuid.uuid4().hex[:8].upper()

    qr = qrcode.make(code)
    qr_filename = f"{code}.png"
    qr.save(os.path.join(QR_FOLDER, qr_filename))

    container = Container(
        container_code=code,
        student_id=student.id,
        qr_code=qr_filename,
        status="Issued"
    )

    db.session.add(container)
    db.session.flush()

    transaction = Transaction(
        container_id=container.id,
        action="Issued"
    )

    db.session.add(transaction)
    db.session.commit()

    return jsonify({
        "message": "Container issued successfully",
        "container_code": code,
        "qr_code": f"/qr_codes/{qr_filename}",
        "qr_url": f"{request.host_url.rstrip('/')}/qr_codes/{qr_filename}",
        "status": container.status
    }), 201


# SERVE QR CODE IMAGE
@app.route("/qr_codes/<path:filename>", methods=["GET"])
def get_qr_code(filename):
    return send_from_directory(QR_FOLDER, filename)


# VERIFY QR CODE
@app.route("/containers/verify/<string:code>", methods=["GET"])
def verify_container(code):
    container = Container.query.filter_by(
        container_code=code
    ).first()

    if not container:
        return jsonify({
            "valid": False,
            "message": "Invalid container QR code"
        }), 404

    return jsonify({
        "valid": True,
        "message": "Container verified successfully",
        "container_code": container.container_code,
        "status": container.status,
        "student_id": container.student_id
    }), 200


# UPDATE CONTAINER STATUS
@app.route("/containers/<string:code>/status", methods=["PUT"])
def update_status(code):
    data = request.get_json(silent=True) or {}

    container = Container.query.filter_by(
        container_code=code
    ).first()

    if not container:
        return jsonify({"error": "Container not found"}), 404

    allowed_statuses = [
        "Issued",
        "In Use",
        "Returned",
        "Sanitized",
        "Ready for Reuse"
    ]

    new_status = data.get("status")

    if new_status not in allowed_statuses:
        return jsonify({
            "error": "Invalid status",
            "allowed_statuses": allowed_statuses
        }), 400

    container.status = new_status

    transaction = Transaction(
        container_id=container.id,
        action=new_status
    )

    db.session.add(transaction)
    db.session.commit()

    return jsonify({
        "message": "Status updated successfully",
        "container_code": code,
        "status": new_status
    }), 200


# VIEW ALL CONTAINERS
@app.route("/containers", methods=["GET"])
def get_containers():
    containers = Container.query.all()

    return jsonify([
        {
            "id": c.id,
            "container_code": c.container_code,
            "student_id": c.student_id,
            "status": c.status,
            "qr_code": c.qr_code,
            "qr_url": (
                f"{request.host_url.rstrip('/')}/qr_codes/{c.qr_code}"
                if c.qr_code else None
            )
        }
        for c in containers
    ])


# VIEW CONTAINERS OF A PARTICULAR STUDENT
@app.route("/students/<int:student_id>/containers", methods=["GET"])
def get_student_containers(student_id):
    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    containers = Container.query.filter_by(
        student_id=student_id
    ).all()

    return jsonify([
        {
            "id": c.id,
            "container_code": c.container_code,
            "student_id": c.student_id,
            "status": c.status,
            "qr_code": c.qr_code,
            "qr_url": (
                f"{request.host_url.rstrip('/')}/qr_codes/{c.qr_code}"
                if c.qr_code else None
            )
        }
        for c in containers
    ]), 200


# TRANSACTION HISTORY
@app.route("/transactions", methods=["GET"])
def get_transactions():
    transactions = Transaction.query.order_by(
        Transaction.timestamp.desc()
    ).all()

    return jsonify([
        {
            "id": t.id,
            "container_id": t.container_id,
            "action": t.action,
            "timestamp": (
                t.timestamp.isoformat()
                if t.timestamp else None
            )
        }
        for t in transactions
    ])


# ADMIN STATISTICS
@app.route("/admin/statistics", methods=["GET"])
def admin_statistics():
    issued = Transaction.query.filter_by(
        action="Issued"
    ).count()

    returned = Container.query.filter_by(
        status="Returned"
    ).count()

    sanitized = Container.query.filter_by(
        status="Sanitized"
    ).count()

    ready = Container.query.filter_by(
        status="Ready for Reuse"
    ).count()

    pending = Container.query.filter(
        Container.status.in_(["Issued", "In Use"])
    ).count()

    return jsonify({
        "total_containers_issued": issued,
        "total_containers_returned": returned,
        "total_containers_sanitized": sanitized,
        "total_containers_ready_for_reuse": ready,
        "pending_returns": pending
    })


if __name__ == "__main__":
    app.run(debug=True)