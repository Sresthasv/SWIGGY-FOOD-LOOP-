
from flask import Blueprint, jsonify, request
from services.swiggy_mcp import SwiggyMCPClient
import asyncio
import os

swiggy_bp = Blueprint("swiggy", __name__)


def run_async(coroutine):
    return asyncio.run(coroutine)


def get_access_token():
    return os.getenv("SWIGGY_ACCESS_TOKEN")


async def fetch_tools(access_token):
    client = SwiggyMCPClient()

    try:
        await client.connect(access_token)
        result = await client.session.list_tools()

        return [
            {
                "name": tool.name,
                "description": tool.description
            }
            for tool in result.tools
        ]
    finally:
        await client.disconnect()


async def execute_tool(access_token, tool_name, arguments):
    client = SwiggyMCPClient()

    try:
        await client.connect(access_token)

        available_tools = await client.session.list_tools()

        allowed_tools = {
            "get_addresses",
            "search_restaurants",
            "get_restaurant_menu"
        }

        available_names = {
            tool.name for tool in available_tools.tools
        }

        if tool_name not in allowed_tools:
            raise ValueError("Tool is not enabled")

        if tool_name not in available_names:
            raise ValueError("Tool is not available")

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


@swiggy_bp.route("/swiggy/tools", methods=["GET"])
def list_swiggy_tools():
    token = get_access_token()

    if not token:
        return jsonify({
            "error": "Swiggy authentication is not configured"
        }), 401

    try:
        tools = run_async(fetch_tools(token))

        return jsonify({
            "success": True,
            "tools": tools
        })

    except Exception:
        return jsonify({
            "error": "Unable to connect to Swiggy MCP"
        }), 502


@swiggy_bp.route("/swiggy/call", methods=["POST"])
def call_swiggy_tool():
    token = get_access_token()

    if not token:
        return jsonify({
            "error": "Swiggy authentication is not configured"
        }), 401

    data = request.get_json(silent=True) or {}

    tool_name = data.get("tool_name")
    arguments = data.get("arguments", {})

    if not tool_name or not isinstance(arguments, dict):
        return jsonify({
            "error": "Valid tool_name and arguments are required"
        }), 400

    try:
        result = run_async(
            execute_tool(token, tool_name, arguments)
        )

        return jsonify(result)

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        return jsonify({
            "error": "Swiggy MCP request failed"
        }), 502

