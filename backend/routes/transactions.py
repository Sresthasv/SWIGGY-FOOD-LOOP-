
from flask import Blueprint, jsonify
from models import db, Transaction, Container

transactions_bp = Blueprint("transactions", __name__)


# Get all container transactions
@transactions_bp.route("/transactions", methods=["GET"])
def get_transactions():

    transactions = (
        db.session.query(Transaction, Container)
        .join(Container, Transaction.container_id == Container.id)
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
            )
        }
        for transaction, container in transactions
    ]), 200
