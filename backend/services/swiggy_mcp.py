
import os
from contextlib import AsyncExitStack

from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client


class SwiggyMCPClient:
    def __init__(self):
        self.server_url = "https://mcp.swiggy.com/food"
        self.session = None
        self.exit_stack = AsyncExitStack()

    async def connect(self, access_token=None):
        headers = {}

        if access_token:
            headers["Authorization"] = f"Bearer {access_token}"

        transport = await self.exit_stack.enter_async_context(
            streamablehttp_client(
                self.server_url,
                headers=headers
            )
        )

        read_stream, write_stream = transport[0], transport[1]

        self.session = await self.exit_stack.enter_async_context(
            ClientSession(read_stream, write_stream)
        )

        await self.session.initialize()

        return await self.session.list_tools()

    async def call_tool(self, tool_name, arguments=None):
        if not self.session:
            raise RuntimeError("MCP client is not connected")

        result = await self.session.call_tool(
            tool_name,
            arguments=arguments or {}
        )

        return result

    async def disconnect(self):
        await self.exit_stack.aclose()
        self.session = None

