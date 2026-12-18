
from flask import Blueprint, jsonify
from models import db, Transaction, Container, CollectionPoint

transactions_bp = Blueprint("transactions", __name__)


@transactions_bp.route("/transactions", methods=["GET"])
def get_transactions():

    transactions = (
        db.session.query(Transaction, Container, CollectionPoint)
        .join(
            Container,
            Transaction.container_id == Container.id
        )
        .outerjoin(
            CollectionPoint,
            Transaction.point_id == CollectionPoint.id
        )
        .order_by(Transaction.timestamp.desc())
        .all()
    )

    return jsonify([
        {
            "id": transaction.id,
            "container_id": transaction.container_id,
            "container_code": container.container_code,
            "action": transaction.action,
            "timestamp": (
                transaction.timestamp.isoformat()
                if transaction.timestamp else None
            ),
            "point_id": transaction.point_id,
            "point_name": (
                point.name if point else None
            )
        }
        for transaction, container, point in transactions
    ]), 200
