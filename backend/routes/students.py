from flask import Blueprint, request, jsonify
from models import db, Student

students_bp = Blueprint("students", __name__)


@students_bp.route("/students", methods=["POST"])
def add_student():
    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()

    if not name or not email:
        return jsonify({"error": "Name and email are required"}), 400

    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({"error": "Invalid email address"}), 400

    existing = Student.query.filter_by(email=email).first()

    if existing:
        return jsonify({"error": "Email already registered"}), 409

    student = Student(name=name, email=email)
    db.session.add(student)

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"error": "Student registration failed"}), 500

    return jsonify({
        "message": "Student registered successfully",
        "student_id": student.id
    }), 201


@students_bp.route("/students", methods=["GET"])
def get_students():
    students = Student.query.all()

    return jsonify([
        {"id": s.id, "name": s.name, "email": s.email}
        for s in students
    ])