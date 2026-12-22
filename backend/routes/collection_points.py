
from flask import Blueprint, jsonify, request
from models import db, CollectionPoint

collection_points_bp = Blueprint("collection_points", __name__)


# GET: Fetch all collection points
@collection_points_bp.route("/collection-points", methods=["GET"])
def get_collection_points():
    points = CollectionPoint.query.order_by(
        CollectionPoint.id.asc()
    ).all()

    return jsonify([
        {
            "id": point.id,
            "name": point.name,
            "active": point.active,
            "created_at": (
                point.created_at.isoformat()
                if point.created_at else None
            )
        }
        for point in points
    ]), 200


# POST: Add a new collection point
@collection_points_bp.route("/collection-points", methods=["POST"])
def add_collection_point():
    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()

    if not name:
        return jsonify({"error": "Collection point name is required"}), 400

    existing = CollectionPoint.query.filter(
        db.func.lower(CollectionPoint.name) == name.lower()
    ).first()

    if existing:
        return jsonify({"error": "Collection point already exists"}), 409

    try:
        point = CollectionPoint(name=name, active=True)
        db.session.add(point)
        db.session.commit()

        return jsonify({
            "message": "Collection point added successfully",
            "point": {
                "id": point.id,
                "name": point.name,
                "active": point.active
            }
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({"error": "Could not add collection point"}), 500


# PUT: Update collection point status
@collection_points_bp.route(
    "/collection-points/<int:point_id>",
    methods=["PUT"]
)
def update_collection_point(point_id):
    data = request.get_json(silent=True) or {}

    if "active" not in data or not isinstance(data["active"], bool):
        return jsonify({
            "error": "A boolean 'active' value is required"
        }), 400

    point = db.session.get(CollectionPoint, point_id)

    if not point:
        return jsonify({"error": "Collection point not found"}), 404

    try:
        point.active = data["active"]
        db.session.commit()

        return jsonify({
            "message": "Collection point updated successfully",
            "point": {
                "id": point.id,
                "name": point.name,
                "active": point.active
            }
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({"error": "Could not update collection point"}), 500
