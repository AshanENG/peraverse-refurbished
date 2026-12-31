"""Collect local diagnostics against a disposable, empty Phase B database."""
from http.client import HTTPConnection
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

CAPTURES = Path("showcase/phase-b")
PAGES = ["/", "/map", "/events", "/crowd-management", "/dashboard/overview"]
METRICS = [
    "total-visitors", "total-checkins", "avg-duration", "repeat-visitors",
    "top3-buildings", "visitors-per-building",
]
PROBES = {
    5173: ["/"],
    3036: [
        "/maps/health", "/heatmap/health", "/map", "/api/search?query=engineering",
        "/api/events", "/api/events/1", "/heatmap/map-data",
        "/socket.io/?EIO=4&transport=polling",
    ],
    5000: [
        "/", "/api/buildings", "/api/analytics/total-visitors", "/api/crowd",
        "/api/building-history/B1",
    ] + [f"/api/analytics/{metric}?buildingId=B1" for metric in METRICS],
}


def probe(port, path):
    connection = HTTPConnection("127.0.0.1", port, timeout=6)
    try:
        connection.request("GET", path)
        response = connection.getresponse()
        print(port, path, response.status, len(response.read()), "bytes")
    except OSError as error:
        print(port, path, error)
    finally:
        connection.close()


def local_only(route):
    if urlparse(route.request.url).hostname in {"127.0.0.1", "localhost"}:
        route.continue_()
    else:
        route.abort()


def capture(browser, path):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, service_workers="block")
    page.route("**/*", local_only)
    page.on("pageerror", lambda error: print(path, str(error)[:140]))
    page.goto("http://localhost:5173" + path, wait_until="domcontentloaded", timeout=90000)
    page.wait_for_timeout(4000)  # Include startup errors without waiting for polling to stop.
    filename = CAPTURES / ((Path(path).name or "home") + ".png")
    page.screenshot(path=filename)
    print(page.url, filename)
    page.close()


if __name__ == "__main__":
    CAPTURES.mkdir(parents=True, exist_ok=True)
    for port, paths in PROBES.items():
        for path in paths:
            probe(port, path)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path="/usr/bin/chromium",
            args=["--disable-background-networking", "--no-proxy-server"],
        )
        for path in PAGES:
            capture(browser, path)
        browser.close()
