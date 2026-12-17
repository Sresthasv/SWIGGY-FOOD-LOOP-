from flask import Blueprint, jsonify
from models import Transaction

transactions_bp = Blueprint("transactions", __name__)

@transactions_bp.route("/transactions", methods=["GET"])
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
