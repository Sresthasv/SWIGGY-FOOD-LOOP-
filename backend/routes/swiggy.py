
import asyncio

from flask import Blueprint, jsonify, request

from models import Student
from services.swiggy_mcp import SwiggyMCPClient

swiggy_bp = Blueprint("swiggy", __name__)


async def fetch_tools(student_id):
    client = SwiggyMCPClient()

    try:
        result = await client.connect_for_student(student_id)

        return [
            {
                "name": tool.name,
                "description": tool.description
            }
            for tool in result.tools
        ]

    finally:
        await client.disconnect()


async def execute_tool(student_id, tool_name, arguments):
    client = SwiggyMCPClient()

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
            raise ValueError("Tool is not available in this account")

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
            result, "structuredContent", None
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


@swiggy_bp.route("/swiggy/tools/<int:student_id>", methods=["GET"])
def list_swiggy_tools(student_id):
    if not Student.query.get(student_id):
        return jsonify({"error": "Student not found"}), 404

    try:
        tools = asyncio.run(fetch_tools(student_id))

        return jsonify({
            "success": True,
            "tools": tools
        })

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        return jsonify({
            "error": "Unable to retrieve Swiggy tools"
        }), 502


@swiggy_bp.route(
    "/swiggy/call/<int:student_id>",
    methods=["POST"]
)
def call_swiggy_tool(student_id):
    if not Student.query.get(student_id):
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
            execute_tool(student_id, tool_name, arguments)
        )

        return jsonify(result)

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        return jsonify({
            "error": "Swiggy MCP request failed"
        }), 502
