
from contextlib import AsyncExitStack
from datetime import datetime, timedelta

from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client

from models import db, SwiggyConnection
from services.token_store import encrypt_token, decrypt_token
from services.swiggy_auth import SwiggyOAuth


class SwiggyMCPClient:

    def __init__(self):
        self.server_url = "https://mcp.swiggy.com/food"
        self.session = None
        self.exit_stack = None

    async def get_student_token(self, student_id):
        connection = SwiggyConnection.query.filter_by(
            student_id=student_id
        ).first()

        if not connection:
            raise ValueError("Student has not connected Swiggy")

        if not connection.access_token_encrypted:
            raise ValueError("Swiggy access token is missing")

        if not connection.expires_at:
            raise ValueError("Swiggy token expiry information is missing")

        # Refresh the token shortly before it expires.
        if connection.expires_at <= datetime.utcnow() + timedelta(minutes=5):

            if not connection.refresh_token_encrypted:
                raise ValueError("Swiggy refresh token is missing")

            old_refresh_token = decrypt_token(
                connection.refresh_token_encrypted
            )

            tokens = await SwiggyOAuth.refresh_token(
                refresh_token=old_refresh_token,
                client_id=connection.client_id
            )

            new_access_token = tokens.get("access_token")
            new_refresh_token = tokens.get("refresh_token")

            if not new_access_token or not new_refresh_token:
                raise RuntimeError("Swiggy token refresh failed")

            connection.access_token_encrypted = encrypt_token(
                new_access_token
            )

            connection.refresh_token_encrypted = encrypt_token(
                new_refresh_token
            )

            expires_in = int(tokens.get("expires_in", 432000))

            connection.expires_at = (
                datetime.utcnow() + timedelta(seconds=expires_in)
            )

            try:
                db.session.commit()
            except Exception:
                db.session.rollback()
                raise

        return decrypt_token(connection.access_token_encrypted)

    async def connect(self, access_token):
        if self.session:
            raise RuntimeError("MCP client is already connected")

        self.exit_stack = AsyncExitStack()

        try:
            read_stream, write_stream, _ = (
                await self.exit_stack.enter_async_context(
                    streamablehttp_client(
                        self.server_url,
                        headers={
                            "Authorization": f"Bearer {access_token}"
                        }
                    )
                )
            )

            self.session = await self.exit_stack.enter_async_context(
                ClientSession(read_stream, write_stream)
            )

            await self.session.initialize()

            return await self.session.list_tools()

        except Exception:
            await self.disconnect()
            raise

    async def connect_for_student(self, student_id):
        access_token = await self.get_student_token(student_id)
        return await self.connect(access_token)

    async def call_tool(self, tool_name, arguments=None):
        if not self.session:
            raise RuntimeError("MCP client is not connected")

        return await self.session.call_tool(
            tool_name,
            arguments=arguments or {}
        )

    async def disconnect(self):
        try:
            if self.exit_stack:
                await self.exit_stack.aclose()
        finally:
            self.session = None
            self.exit_stack = None
