import os
import pytest
import requests

BASE_URL = os.getenv("PORTFOLIO_URL", "https://justin-cuenza-qa.web.app").rstrip("/")
TIMEOUT = 10
HEADERS = {"User-Agent": "justin-cuenza-qa-pytest/1.0"}


@pytest.mark.parametrize(
    "path",
    [
        "/",
        "/case/hris-regression",
        "/case/patch-deployment",
        "/case/qa-artifacts",
        "/case/api-validation",
        "/robots.txt",
        "/sitemap.xml",
    ],
)
def test_portfolio_routes_return_200(path: str) -> None:
    res = requests.get(f"{BASE_URL}{path}", headers=HEADERS, timeout=TIMEOUT)
    assert res.status_code == 200
    assert len(res.content) > 0


@pytest.mark.parametrize(
    ("path", "expected_content_type"),
    [
        ("/assets/justin-cuenza.jpg", "image/jpeg"),
        ("/assets/Cuenza_Justin_Resume.pdf", "application/pdf"),
        ("/test-results/summary.json", "application/json"),
    ],
)
def test_static_assets_and_content_types(path: str, expected_content_type: str) -> None:
    res = requests.get(f"{BASE_URL}{path}", headers=HEADERS, timeout=TIMEOUT)
    assert res.status_code == 200
    assert expected_content_type in res.headers.get("Content-Type", "")
    assert len(res.content) > 0


def test_summary_json_schema() -> None:
    res = requests.get(f"{BASE_URL}/test-results/summary.json", headers=HEADERS, timeout=TIMEOUT)
    assert res.status_code == 200
    data = res.json()
    for key in ("total", "passed", "failed", "skipped", "passRate", "lastRun"):
        assert key in data, f"Missing key: {key}"
    assert isinstance(data["total"], int) and data["total"] > 0
    assert isinstance(data["passed"], int) and data["passed"] >= 0
    assert isinstance(data["failed"], int) and data["failed"] >= 0
    assert 0 <= data["passRate"] <= 100


def test_security_and_cache_headers() -> None:
    res = requests.get(f"{BASE_URL}/index.html", headers=HEADERS, timeout=TIMEOUT)
    assert res.status_code == 200
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("X-Frame-Options") == "SAMEORIGIN"
    assert res.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    assert "no-cache" in res.headers.get("Cache-Control", "")


def test_response_latency_under_sla() -> None:
    res = requests.get(f"{BASE_URL}/", headers=HEADERS, timeout=TIMEOUT)
    assert res.status_code == 200
    assert res.elapsed.total_seconds() < 3.0, f"Slow response: {res.elapsed.total_seconds():.2f}s"


@pytest.mark.parametrize(
    "url",
    [
        "https://github.com/just-qa",
        "https://github.com/just-qa/QA",
    ],
)
def test_external_links_reachable(url: str) -> None:
    res = requests.head(url, headers=HEADERS, allow_redirects=True, timeout=TIMEOUT)
    if res.status_code == 405:
        res = requests.get(url, headers=HEADERS, allow_redirects=True, timeout=TIMEOUT)
    assert res.status_code < 400, f"{url} returned {res.status_code}"
