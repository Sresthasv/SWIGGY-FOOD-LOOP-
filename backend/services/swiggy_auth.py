
import base64
import hashlib
import secrets
import os
from urllib.parse import urlencode

import httpx

REDIRECT_URI = os.getenv(
    "SWIGGY_REDIRECT_URI",
    "http://localhost:5000/swiggy/callback"
)

SWIGGY_BASE_URL = "https://mcp.swiggy.com"

REGISTER_URL = f"{SWIGGY_BASE_URL}/auth/register"
AUTHORIZE_URL = f"{SWIGGY_BASE_URL}/auth/authorize"
TOKEN_URL = f"{SWIGGY_BASE_URL}/auth/token"
LOGOUT_URL = f"{SWIGGY_BASE_URL}/auth/logout"

SCOPE = "mcp:tools"


class SwiggyOAuth:

    @staticmethod
    def generate_pkce():
        verifier = secrets.token_urlsafe(32)

        challenge = base64.urlsafe_b64encode(
            hashlib.sha256(verifier.encode()).digest()
        ).decode().rstrip("=")

        return verifier, challenge

    @staticmethod
    def generate_state():
        return secrets.token_urlsafe(32)

    @staticmethod
    async def register_client(redirect_uri):
        payload = {
            "client_name": "FoodLoop",
            "redirect_uris": [redirect_uri],
            "grant_types": ["authorization_code", "refresh_token"],
            "response_types": ["code"],
            "token_endpoint_auth_method": "none"
        }

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                REGISTER_URL,
                json=payload,
                headers={"Content-Type": "application/json"}
            )

        if not response.is_success:
            raise RuntimeError(
                f"Swiggy client registration failed: "
                f"{response.status_code} - {response.text}"
            )

        return response.json()

    @staticmethod
    def create_authorization_url(
        client_id,
        redirect_uri,
        code_challenge,
        state
    ):
        params = {
            "response_type": "code",
            "client_id": client_id,
            "redirect_uri": redirect_uri,
            "code_challenge": code_challenge,
            "code_challenge_method": "S256",
            "state": state,
            "scope": SCOPE
        }

        return f"{AUTHORIZE_URL}?{urlencode(params)}"

    @staticmethod
    async def exchange_code(
        code,
        code_verifier,
        client_id,
        redirect_uri
    ):
        payload = {
            "grant_type": "authorization_code",
            "code": code,
            "code_verifier": code_verifier,
            "client_id": client_id,
            "redirect_uri": redirect_uri
        }

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                TOKEN_URL,
                json=payload,
                headers={"Content-Type": "application/json"}
            )

        if not response.is_success:
            raise RuntimeError(
                f"Swiggy token exchange failed: "
                f"{response.status_code} - {response.text}"
            )

        return response.json()

    @staticmethod
    async def refresh_token(refresh_token, client_id):
        payload = {
            "grant_type": "refresh_token",
            "refresh_token": refresh_token,
            "client_id": client_id
        }

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                TOKEN_URL,
                json=payload,
                headers={"Content-Type": "application/json"}
            )

        if not response.is_success:
            raise RuntimeError(
                f"Swiggy token refresh failed: "
                f"{response.status_code} - {response.text}"
            )

        return response.json()

    @staticmethod
    async def logout(access_token):
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                LOGOUT_URL,
                headers={
                    "Authorization": f"Bearer {access_token}"
                }
            )

            response.raise_for_status()
            return True
