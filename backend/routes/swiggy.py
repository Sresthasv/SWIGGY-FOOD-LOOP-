
import asyncio
import os
from datetime import datetime, timedelta
from urllib.parse import urlencode

from flask import (
    Blueprint,
    jsonify,
    request,
    redirect,
    session
)

from models import db, Student, SwiggyConnection
from services.swiggy_auth import SwiggyOAuth, REDIRECT_URI
from services.swiggy_mcp import SwiggyMCPClient
from services.token_store import encrypt_token


swiggy_bp = Blueprint("swiggy", __name__)

FRONTEND_URL = os.getenv(
    "FOODLOOP_FRONTEND_URL",
    "http://localhost:5173/dashboard"
)


def frontend_redirect(status, message=None):
    params = {"swiggy": status}

    if message:
        params["message"] = message

    separator = "&" if "?" in FRONTEND_URL else "?"

    return redirect(
        FRONTEND_URL + separator + urlencode(params)
    )


# ----------------------------------
# 1. START SWIGGY OAUTH CONNECTION
# ----------------------------------

@swiggy_bp.route(
    "/swiggy/connect/<int:student_id>",
    methods=["GET"]
)
def connect_swiggy(student_id):

    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    try:
        verifier, challenge = SwiggyOAuth.generate_pkce()
        state = SwiggyOAuth.generate_state()

        registration = asyncio.run(
            SwiggyOAuth.register_client(REDIRECT_URI)
        )

        client_id = registration.get("client_id")

        if not client_id:
            raise RuntimeError(
                "Swiggy did not return a client ID"
            )

        authorization_url = (
            SwiggyOAuth.create_authorization_url(
                client_id=client_id,
                redirect_uri=REDIRECT_URI,
                code_challenge=challenge,
                state=state
            )
        )

        session["swiggy_oauth"] = {
            "state": state,
            "verifier": verifier,
            "client_id": client_id,
            "student_id": student_id
        }

        return redirect(authorization_url)

    except Exception as error:
        print(
            f"Swiggy OAuth start error: "
            f"{type(error).__name__}: {error}"
        )

        return jsonify({
            "error": "Unable to start Swiggy authorization"
        }), 502


# ----------------------------------
# 2. HANDLE SWIGGY OAUTH CALLBACK
# ----------------------------------

@swiggy_bp.route(
    "/swiggy/callback",
    methods=["GET"]
)
def swiggy_callback():

    oauth_data = session.get("swiggy_oauth")

    if not oauth_data:
        return frontend_redirect(
            "error",
            "OAuth session expired. Please connect again."
        )

    student_id = oauth_data.get("student_id")

    if not student_id or not db.session.get(Student, student_id):
        session.pop("swiggy_oauth", None)

        return frontend_redirect(
            "error",
            "Student account not found. Please connect again."
        )

    returned_state = request.args.get("state")
    authorization_code = request.args.get("code")

    if request.args.get("error"):
        session.pop("swiggy_oauth", None)

        return frontend_redirect(
            "error",
            "Swiggy authorization was not completed."
        )

    if not returned_state or returned_state != oauth_data["state"]:
        session.pop("swiggy_oauth", None)

        return frontend_redirect(
            "error",
            "Invalid OAuth state. Please try again."
        )

    if not authorization_code:
        session.pop("swiggy_oauth", None)

        return frontend_redirect(
            "error",
            "Authorization code was not received."
        )

    session.pop("swiggy_oauth", None)

    try:
        tokens = asyncio.run(
            SwiggyOAuth.exchange_code(
                code=authorization_code,
                code_verifier=oauth_data["verifier"],
                client_id=oauth_data["client_id"],
                redirect_uri=REDIRECT_URI
            )
        )

        access_token = tokens.get("access_token")
        refresh_token = tokens.get("refresh_token")

        if not access_token or not refresh_token:
            raise RuntimeError(
                "Required Swiggy tokens were not returned"
            )

        expires_in = int(tokens.get("expires_in", 432000))

        connection = SwiggyConnection.query.filter_by(
            student_id=student_id
        ).first()

        if not connection:
            connection = SwiggyConnection(
                student_id=student_id
            )
            db.session.add(connection)

        connection.client_id = oauth_data["client_id"]

        connection.access_token_encrypted = encrypt_token(
            access_token
        )

        connection.refresh_token_encrypted = encrypt_token(
            refresh_token
        )

        connection.expires_at = (
            datetime.utcnow() + timedelta(seconds=expires_in)
        )

        connection.connected_at = datetime.utcnow()

        db.session.commit()

        return frontend_redirect("connected")

    except Exception as error:
        db.session.rollback()

        print(
            f"Swiggy OAuth callback error: "
            f"{type(error).__name__}: {error}"
        )

        return frontend_redirect(
            "error",
            "Unable to complete Swiggy connection."
        )


# ----------------------------------
# 3. FETCH AVAILABLE MCP TOOLS
# ----------------------------------

async def fetch_tools(student_id):

    client = SwiggyMCPClient()

    try:
        result = await client.connect_for_student(student_id)

        return [
            {
                "name": tool.name,
                "description": tool.description,
                "inputSchema": tool.inputSchema
            }
            for tool in result.tools
        ]

    finally:
        await client.disconnect()


@swiggy_bp.route(
    "/swiggy/tools/<int:student_id>",
    methods=["GET"]
)
def list_swiggy_tools(student_id):

    if not db.session.get(Student, student_id):
        return jsonify({"error": "Student not found"}), 404

    try:
        tools = asyncio.run(fetch_tools(student_id))

        return jsonify({
            "success": True,
            "tools": tools
        })

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception as error:
        print(
            f"Swiggy tool listing error: "
            f"{type(error).__name__}: {error}"
        )

        return jsonify({
            "error": "Unable to retrieve Swiggy tools"
        }), 502


# ----------------------------------
# 4. EXECUTE MCP TOOLS
# ----------------------------------

async def execute_tool(student_id, tool_name, arguments):

    client = SwiggyMCPClient()

    # Keep restricted until actual MCP tool
    # names and checkout flow are verified.
    allowed_tools = {
        "get_addresses",
        "search_restaurants",
        "get_restaurant_menu"
    }

    try:
        if tool_name not in allowed_tools:
            raise ValueError("This tool is not enabled yet")

        await client.connect_for_student(student_id)

        available_tools = await client.session.list_tools()

        available_names = {
            tool.name for tool in available_tools.tools
        }

        if tool_name not in available_names:
            raise ValueError(
                "Tool is not available in this Swiggy account"
            )

        result = await client.call_tool(
            tool_name,
            arguments
        )

        if result.isError:
            return {
                "success": False,
                "error": "Swiggy MCP tool call failed"
            }

        structured_data = getattr(
            result,
            "structuredContent",
            None
        )

        if structured_data is not None:
            return {
                "success": True,
                "data": structured_data
            }

        return {
            "success": True,
            "data": [
                item.text
                for item in result.content
                if hasattr(item, "text")
            ]
        }

    finally:
        await client.disconnect()


@swiggy_bp.route(
    "/swiggy/call/<int:student_id>",
    methods=["POST"]
)
def call_swiggy_tool(student_id):

    if not db.session.get(Student, student_id):
        return jsonify({"error": "Student not found"}), 404

    data = request.get_json(silent=True) or {}

    tool_name = data.get("tool_name")
    arguments = data.get("arguments", {})

    if not tool_name or not isinstance(arguments, dict):
        return jsonify({
            "error": "Valid tool_name and arguments are required"
        }), 400

    try:
        result = asyncio.run(
            execute_tool(
                student_id,
                tool_name,
                arguments
            )
        )

        return jsonify(result)

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception as error:
        print(
            f"Swiggy MCP error: "
            f"{type(error).__name__}: {error}"
        )

        return jsonify({
            "error": "Swiggy MCP request failed"
        }), 502
