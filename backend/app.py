from dotenv import load_dotenv

load_dotenv()

from flask import Flask, jsonify
from flask_cors import CORS
from models import db, Container, Transaction

from routes.students import students_bp
from routes.containers import containers_bp
from routes.transactions import transactions_bp
from routes.swiggy import swiggy_bp
from routes.collection_points import collection_points_bp

import os

app = Flask(__name__)

app.secret_key = os.getenv("FLASK_SECRET_KEY")

if not app.secret_key:
    raise RuntimeError("FLASK_SECRET_KEY is not configured")

# Enable communication with React frontend
CORS(
    app,
    origins=["http://localhost:5173"],
    supports_credentials=True
)

# Database configuration
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///foodloop.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

# Create QR code storage directory
QR_FOLDER = os.path.join(app.root_path, "qr_codes")
os.makedirs(QR_FOLDER, exist_ok=True)

# Register Blueprints
app.register_blueprint(students_bp)
app.register_blueprint(containers_bp)
app.register_blueprint(transactions_bp)
app.register_blueprint(swiggy_bp)
app.register_blueprint(collection_points_bp)

# Initialize database tables
with app.app_context():
    db.create_all()


# HOME API
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to Swiggy FoodLoop Backend!",
        "status": "Running"
    })


# ADMIN STATISTICS API
@app.route("/admin/statistics", methods=["GET"])
def admin_statistics():

    issued = Transaction.query.filter_by(
        action="Issued"
    ).count()

    returned = Container.query.filter_by(
        status="Returned"
    ).count()

    sanitized = Container.query.filter_by(
        status="Sanitized"
    ).count()

    ready = Container.query.filter_by(
        status="Ready for Reuse"
    ).count()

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
