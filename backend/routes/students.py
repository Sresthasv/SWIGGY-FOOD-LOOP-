
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, Student

students_bp = Blueprint("students", __name__)


# POST: Register a new FoodLoop student
@students_bp.route("/students", methods=["POST"])
def add_student():
    data = request.get_json(silent=True) or {}

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not all(isinstance(value, str) for value in [name, email, password]):
        return jsonify({
            "error": "Name, email and password are required"
        }), 400

    name = name.strip()
    email = email.strip().lower()

    if not name or not email or not password:
        return jsonify({
            "error": "Name, email and password are required"
        }), 400

    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({"error": "Invalid email address"}), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must contain at least 8 characters"
        }), 400

    existing = Student.query.filter_by(email=email).first()

    if existing:
        return jsonify({"error": "Email already registered"}), 409

    student = Student(
        name=name,
        email=email,
        password_hash=generate_password_hash(password)
    )

    try:
        db.session.add(student)
        db.session.commit()

        return jsonify({
            "message": "Student registered successfully",
            "student_id": student.id,
            "name": student.name,
            "email": student.email
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({
            "error": "Student registration failed"
        }), 500


# POST: Login an existing FoodLoop student
@students_bp.route("/students/login", methods=["POST"])
def login_student():
    data = request.get_json(silent=True) or {}

    email = data.get("email")
    password = data.get("password")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "error": "Email and password are required"
        }), 400

    email = email.strip().lower()

    student = Student.query.filter_by(email=email).first()

    if (
        not student
        or not student.password_hash
        or not check_password_hash(student.password_hash, password)
    ):
        return jsonify({
            "error": "Invalid email or password"
        }), 401

    return jsonify({
        "message": "Login successful",
        "student_id": student.id,
        "name": student.name,
        "email": student.email
    }), 200


# GET: Fetch registered students
@students_bp.route("/students", methods=["GET"])
def get_students():
    students = Student.query.all()

    return jsonify([
        {
            "id": student.id,
            "name": student.name,
            "email": student.email
        }
        for student in students
    ]), 200
