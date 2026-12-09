import os
import requests

PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "justin-cuenza-qa")
FIRESTORE_URL = (
    f"https://firestore.googleapis.com/v1/projects/{PROJECT_ID}"
    "/databases/(default)/documents/messages"
)
TIMEOUT = 10


def test_firestore_database_online_and_rules_enforced() -> None:
    """
    Verifies Cloud Firestore is enabled, reachable, and actively enforcing firestore.rules.
    Unauthenticated GET must return 403 PERMISSION_DENIED (never 404/5xx or 200 public leak).
    """
    res = requests.get(FIRESTORE_URL, timeout=TIMEOUT)
    assert res.elapsed.total_seconds() < 3.0, f"Slow Firestore response: {res.elapsed.total_seconds():.2f}s"
    assert res.status_code == 403, f"Expected 403 PERMISSION_DENIED, got {res.status_code}: {res.text[:200]}"
    body = res.json()
    error = body.get("error", {})
    assert error.get("status") == "PERMISSION_DENIED", f"Unexpected Firestore error (API disabled?): {error}"
