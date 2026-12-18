"""ALTCHA proof of work (altcha.org, version 1 of the protocol), made and checked here, so no third party is called.
The visitor's browser looks for the number behind a hash. The server signs the hash, so it can check the answer without storing the challenge."""
import base64
import binascii
import hashlib
import hmac
import json
import os
import re
import secrets
import time

MAX_NUMBER = 50_000  # about a second of work in a browser
LIFE = 600  # seconds a challenge may be solved


def key(db):
    if os.environ.get("CIRCLEAI_ALTCHA_KEY"):
        return os.environ["CIRCLEAI_ALTCHA_KEY"].encode()
    db.execute("INSERT OR IGNORE INTO intake_secrets (name, value) VALUES ('altcha', ?)", (secrets.token_hex(32),))
    return db.execute("SELECT value FROM intake_secrets WHERE name = 'altcha'").fetchone()[0].encode()


def _sign(db, digest):
    return hmac.new(key(db), digest.encode(), "sha256").hexdigest()


def challenge(db, now=None):
    salt = f"{secrets.token_hex(12)}?expires={int((now or time.time()) + LIFE)}"
    digest = hashlib.sha256(f"{salt}{secrets.randbelow(MAX_NUMBER + 1)}".encode()).hexdigest()
    return {"algorithm": "SHA-256", "challenge": digest, "salt": salt, "maxnumber": MAX_NUMBER, "signature": _sign(db, digest)}


def verify(db, payload, now=None):
    """True once per solved challenge: right hash, our signature, not expired, not used before."""
    now = int(now or time.time())
    try:
        data = json.loads(base64.b64decode(payload, validate=True))
        number, salt, digest = data["number"], data["salt"], data["challenge"]
        expires = re.search(r"[?&]expires=(\d+)", salt)
        if (data["algorithm"] != "SHA-256" or type(number) is not int or not 0 <= number <= MAX_NUMBER or not expires
                or int(expires[1]) < now or not isinstance(digest, str)):
            return False
        if not hmac.compare_digest(hashlib.sha256(f"{salt}{number}".encode()).hexdigest(), digest):
            return False
        if not hmac.compare_digest(_sign(db, digest), str(data["signature"])):
            return False
    except (ValueError, TypeError, KeyError, binascii.Error):
        return False
    db.execute("DELETE FROM intake_solved WHERE at < ?", (now - 2 * LIFE,))
    # the answer is stored in 1 statement, so 2 parallel posts of it cannot both pass
    return db.execute("INSERT OR IGNORE INTO intake_solved (challenge, at) VALUES (?, ?)", (digest, now)).rowcount == 1
