"""Gate C local browser checks. Use only with the private demo."""
from subprocess import run
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


def traffic(action):
    run(["node", "demo/run.cjs", action], check=True)


def visit(path):
    page.goto("http://localhost:5173" + path, wait_until="domcontentloaded", timeout=120000)
    expect(page.get_by_text("Local demo", exact=False).first).to_be_visible()


def local_only(route):
    if urlparse(route.request.url).hostname in ("localhost", "127.0.0.1"):
        route.continue_()
    else:
        route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-proxy-server"])
    page = browser.new_page(viewport={"width": 1440, "height": 900}, service_workers="block")
    page.route("**/*", local_only)
    errors = []
    page.on("pageerror", lambda e: errors.append((page.url, e.stack)))
    page.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    page.set_default_timeout(30000)
    expect.set_options(timeout=30000)

    traffic("normal")
    visit("/")
    expect(page.get_by_text("Crowd Management System", exact=True).first).to_be_visible()
    print("Homepage rendered")
    visit("/events")
    expect(page.get_by_text("Not now", exact=True)).to_have_count(0)
    page.get_by_text("Campus Robotics", exact=True).first.click()
    expect(page.locator(".event-title")).to_have_text("Campus Robotics")
    print("List to event details")
    visit("/map")
    page.fill(".map-search-input:visible", "robotics")
    page.locator(".map-search-result:visible").first.click()
    page.click("[aria-label=Navigate]:visible")
    expect(page.locator(".leaflet-route-pane path")).to_have_count(3)
    print("Map search to route with start and end markers")
    visit("/dashboard/overview")
    page.fill("input[type=email]", "demo@example.invalid")
    page.fill("input[type=password]", "DemoOnly-227")
    page.click("button[type=submit]")
    expect(page.get_by_text("62", exact=True).first).to_be_visible()
    print("Organizer login and 62 active check-ins")
    visit("/crowd-management")
    page.locator("select").first.select_option("B13")
    expect(page.locator(".stat-value").first).to_have_text("831")
    expect(page.get_by_text("62 of 200", exact=False)).to_be_visible()
    try:
        traffic("peak")
        expect(page.locator(".stat-value").first).to_have_text("2595")
        expect(page.get_by_text("182 of 200", exact=False)).to_be_visible()
        visit("/dashboard/overview")
        expect(page.get_by_text("182", exact=True).first).to_be_visible()
        print("Peak reflected in heatmap and organizer overview")
    finally:
        traffic("normal")
    browser.close()
    assert not errors, errors
