from flask import Blueprint, request, jsonify
from models import db, Student

students_bp = Blueprint("students", __name__)

@students_bp.route("/students", methods=["POST"])
def add_student():
    data = request.get_json(silent=True) or {}

    if not data.get("name") or not data.get("email"):
        return jsonify({"error": "Name and email are required"}), 400

    existing = Student.query.filter_by(email=data["email"]).first()
    if existing:
        return jsonify({"error": "Email already registered"}), 409

    student = Student(name=data["name"], email=data["email"])
    db.session.add(student)
    db.session.commit()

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
