from flask import Flask, request, jsonify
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

os.makedirs("qr_codes", exist_ok=True)

with app.app_context():
    db.create_all()


# HOME API
@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to Swiggy FoodLoop Backend!",
        "status": "Running"
    })


# STUDENT REGISTRATION API
@app.route("/students", methods=["POST"])
def add_student():
    data = request.get_json(silent=True) or {}

    if not data.get("name") or not data.get("email"):
        return jsonify({"error": "Name and email are required"}), 400

    existing = Student.query.filter_by(email=data["email"]).first()

    if existing:
        return jsonify({"error": "Email already registered"}), 409

    student = Student(
        name=data["name"],
        email=data["email"]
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

    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    code = "FL-" + uuid.uuid4().hex[:8].upper()

    qr = qrcode.make(code)

    qr_path = f"qr_codes/{code}.png"
    qr.save(qr_path)

    container = Container(
        container_code=code,
        student_id=student.id,
        qr_code=qr_path,
        status="Issued"
    )

    db.session.add(container)
    db.session.commit()

    transaction = Transaction(
        container_id=container.id,
        action="Issued"
    )

    db.session.add(transaction)
    db.session.commit()

    return jsonify({
        "message": "Container issued successfully",
        "container_code": code,
        "qr_code": qr_path
    }), 201


# VERIFY QR CODE API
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


# UPDATE CONTAINER STATUS API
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
        return jsonify({"error": "Invalid status"}), 400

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
    })


# VIEW ALL CONTAINERS API
@app.route("/containers", methods=["GET"])
def get_containers():
    containers = Container.query.all()

    return jsonify([
        {
            "id": c.id,
            "container_code": c.container_code,
            "student_id": c.student_id,
            "status": c.status,
            "qr_code": c.qr_code
        }
        for c in containers
    ])


# TRANSACTION HISTORY API
@app.route("/transactions", methods=["GET"])
def get_transactions():
    transactions = Transaction.query.all()

    return jsonify([
        {
            "id": t.id,
            "container_id": t.container_id,
            "action": t.action,
            "timestamp": t.timestamp.isoformat()
        }
        for t in transactions
    ])

# ADMIN STATISTICS API
@app.route("/admin/statistics", methods=["GET"])
def admin_statistics():

    issued = Transaction.query.filter_by(action="Issued").count()

    returned = Container.query.filter_by(status="Returned").count()
    sanitized = Container.query.filter_by(status="Sanitized").count()
    ready = Container.query.filter_by(status="Ready for Reuse").count()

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
