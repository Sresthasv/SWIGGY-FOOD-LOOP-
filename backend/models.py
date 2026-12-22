
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()


class Student(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)

    containers = db.relationship("Container", backref="student")


class CollectionPoint(db.Model):
    __tablename__ = "collection_points"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), unique=True, nullable=False)
    active = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    containers = db.relationship(
        "Container",
        backref="collection_point",
        foreign_keys="Container.point_id"
    )

    transactions = db.relationship(
        "Transaction",
        backref="collection_point",
        foreign_keys="Transaction.point_id"
    )


class Container(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    container_code = db.Column(
        db.String(50),
        unique=True,
        nullable=False
    )

    # Nullable so the admin can register inventory
    # before assigning a container to a student.
    student_id = db.Column(
        db.Integer,
        db.ForeignKey("student.id"),
        nullable=True
    )

    order_id = db.Column(
        db.String(100),
        nullable=True,
        index=True
    )

    status = db.Column(
        db.String(30),
        default="Ready for Reuse",
        nullable=False
    )

    qr_code = db.Column(db.String(200))

    # Latest collection point associated with this container.
    point_id = db.Column(
        db.Integer,
        db.ForeignKey("collection_points.id"),
        nullable=True
    )

    issue_date = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


class Transaction(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    container_id = db.Column(
        db.Integer,
        db.ForeignKey("container.id"),
        nullable=False
    )

    action = db.Column(
        db.String(50),
        nullable=False
    )

    # Collection point where the return was recorded.
    point_id = db.Column(
        db.Integer,
        db.ForeignKey("collection_points.id"),
        nullable=True
    )

    timestamp = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


class SwiggyConnection(db.Model):
    __tablename__ = "swiggy_connections"

    id = db.Column(db.Integer, primary_key=True)

    student_id = db.Column(
        db.Integer,
        db.ForeignKey("student.id"),
        unique=True,
        nullable=False
    )

    client_id = db.Column(
        db.String(255),
        nullable=False
    )

    access_token_encrypted = db.Column(
        db.Text,
        nullable=False
    )

    refresh_token_encrypted = db.Column(
        db.Text,
        nullable=False
    )

    expires_at = db.Column(
        db.DateTime,
        nullable=False
    )

    connected_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )

    student = db.relationship(
        "Student",
        backref=db.backref(
            "swiggy_connection",
            uselist=False
        )
    )
