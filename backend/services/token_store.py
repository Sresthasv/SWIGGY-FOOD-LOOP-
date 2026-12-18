
import os
from cryptography.fernet import Fernet, InvalidToken


def get_cipher():
    key = os.getenv("FOODLOOP_TOKEN_ENCRYPTION_KEY")

    if not key:
        raise RuntimeError(
            "Token encryption key is not configured"
        )

    try:
        return Fernet(key.encode())
    except (ValueError, TypeError):
        raise RuntimeError(
            "Invalid token encryption key. "
            "Configure a valid Fernet key."
        )


def encrypt_token(token):
    if not token:
        raise ValueError("Token cannot be empty")

    cipher = get_cipher()

    return cipher.encrypt(
        token.encode()
    ).decode()


def decrypt_token(encrypted_token):
    if not encrypted_token:
        raise ValueError("Encrypted token cannot be empty")

    cipher = get_cipher()

    try:
        return cipher.decrypt(
            encrypted_token.encode()
        ).decode()
    except InvalidToken:
        raise ValueError(
            "Unable to decrypt token. Check the encryption key."
        )
