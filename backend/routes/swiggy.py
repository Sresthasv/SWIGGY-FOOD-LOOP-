
import asyncio
import secrets
from datetime import datetime, timedelta

from flask import Blueprint, jsonify, redirect, request

from models import db, Student, SwiggyConnection
from services.swiggy_auth import SwiggyOAuth, REDIRECT_URI
from services.token_store import encrypt_token

swiggy_bp = Blueprint("swiggy", __name__)

# Temporary storage for pending OAuth attempts.
# Suitable for our single-process local prototype.
pending_auth = {}


@swiggy_bp.route("/swiggy/connect/<int:student_id>", methods=["GET"])
def connect_swiggy(student_id):
    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    try:
        # Register FoodLoop dynamically with Swiggy.
        registration = asyncio.run(
            SwiggyOAuth.register_client(REDIRECT_URI)
        )

        client_id = registration.get("client_id")

        if not client_id:
            return jsonify({
                "error": "Swiggy did not return a client ID"
            }), 502

        verifier, challenge = SwiggyOAuth.generate_pkce()
        state = SwiggyOAuth.generate_state()

        pending_auth[state] = {
            "student_id": student.id,
            "client_id": client_id,
            "verifier": verifier,
            "redirect_uri": REDIRECT_URI
        }

        authorization_url = SwiggyOAuth.create_authorization_url(
            client_id=client_id,
            redirect_uri=REDIRECT_URI,
            code_challenge=challenge,
            state=state
        )

        return jsonify({
            "success": True,
            "authorization_url": authorization_url,
            "message": "Open this URL to connect your Swiggy account"
        })

    except Exception:
        return jsonify({
            "error": "Unable to start Swiggy authorization"
        }), 502


@swiggy_bp.route("/swiggy/callback", methods=["GET"])
def swiggy_callback():
    code = request.args.get("code")
    state = request.args.get("state")
    oauth_error = request.args.get("error")

    if oauth_error:
        return jsonify({
            "error": "Swiggy authorization was not completed",
            "details": oauth_error
        }), 400

    if not code or not state:
        return jsonify({
            "error": "Authorization code or state is missing"
        }), 400

    auth_data = pending_auth.pop(state, None)

    if not auth_data:
        return jsonify({
            "error": "Invalid or expired authorization state"
        }), 400

    try:
        tokens = asyncio.run(
            SwiggyOAuth.exchange_code(
                code=code,
                code_verifier=auth_data["verifier"],
                client_id=auth_data["client_id"],
                redirect_uri=auth_data["redirect_uri"]
            )
        )

        access_token = tokens.get("access_token")
        refresh_token = tokens.get("refresh_token")
        expires_in = tokens.get("expires_in", 432000)

        if not access_token or not refresh_token:
            return jsonify({
                "error": "Swiggy did not return the required tokens"
            }), 502

        connection = SwiggyConnection.query.filter_by(
            student_id=auth_data["student_id"]
        ).first()

        if not connection:
            connection = SwiggyConnection(
                student_id=auth_data["student_id"]
            )
            db.session.add(connection)

        connection.client_id = auth_data["client_id"]
        connection.access_token_encrypted = encrypt_token(access_token)
        connection.refresh_token_encrypted = encrypt_token(refresh_token)
        connection.expires_at = datetime.utcnow() + timedelta(
            seconds=int(expires_in)
        )

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Swiggy account connected successfully",
            "student_id": auth_data["student_id"]
        })

    except Exception:
        db.session.rollback()

        return jsonify({
            "error": "Unable to complete Swiggy connection"        }), 502
