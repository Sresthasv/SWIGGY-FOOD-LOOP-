from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()


class Student(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)

    containers = db.relationship("Container", backref="student")


class Container(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    container_code = db.Column(db.String(50), unique=True)
    student_id = db.Column(db.Integer, db.ForeignKey("student.id"))
    order_id = db.Column(db.String(100), nullable=True)
    status = db.Column(db.String(30), default="Issued")
    qr_code = db.Column(db.String(200))
    issue_date = db.Column(db.DateTime, default=datetime.utcnow)


class Transaction(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    container_id = db.Column(db.Integer, db.ForeignKey("container.id"))
    action = db.Column(db.String(50))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
