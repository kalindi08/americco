"""Envelope encryption for personal fields (AES-256-GCM, RULES section 4).

Each record gets its own data key. A key-encryption key wraps it; locally that key is a
private Compose secret, and an approved KMS replaces it before real data is collected.
"""

import os
from dataclasses import dataclass

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

NONCE = 12


@dataclass(frozen=True)
class Sealed:
    ciphertext: bytes
    wrapped_key: bytes
    key_id: str


class FieldCipher:
    def __init__(self, key: bytes, key_id: str) -> None:
        if len(key) != 32:
            raise ValueError("Expected a 256-bit key")
        self._kek = AESGCM(key)
        self.key_id = key_id

    def seal(self, plaintext: bytes, context: bytes) -> Sealed:
        data_key = AESGCM.generate_key(bit_length=256)
        return Sealed(
            ciphertext=_encrypt(AESGCM(data_key), plaintext, context),
            wrapped_key=_encrypt(self._kek, data_key, self._wrap_context(context)),
            key_id=self.key_id,
        )

    def open(self, sealed: Sealed, context: bytes) -> bytes:
        if sealed.key_id != self.key_id:
            raise ValueError("Unknown key version")
        data_key = _decrypt(self._kek, sealed.wrapped_key, self._wrap_context(context))
        return _decrypt(AESGCM(data_key), sealed.ciphertext, context)

    def _wrap_context(self, context: bytes) -> bytes:
        return self.key_id.encode() + b"\x00" + context


def _encrypt(cipher: AESGCM, plaintext: bytes, context: bytes) -> bytes:
    nonce = os.urandom(NONCE)
    return nonce + cipher.encrypt(nonce, plaintext, context)


def _decrypt(cipher: AESGCM, blob: bytes, context: bytes) -> bytes:
    return cipher.decrypt(blob[:NONCE], blob[NONCE:], context)
