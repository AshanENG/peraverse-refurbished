"""Local review checks. Run after normal seeding with the two demo APIs and Vite."""
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


def local_only(route):
    if urlparse(route.request.url).hostname in ("localhost", "127.0.0.1"):
        route.continue_()
    else:
        route.abort()


def fail_once(url):
    page.route(url, lambda route: route.fulfill(status=503, json={}), times=1)


def visit(path):
    page.goto("http://localhost:5173" + path, wait_until="domcontentloaded")
    expect(page.locator(".App > main > aside")).to_be_visible()


def check_widths():
    for width in (1440, 768, 390):
        page.set_viewport_size({"width": width, "height": 844})
        page.wait_for_timeout(500)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (page.url, width)
    print("Width checks passed", page.url)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-proxy-server"])
    page = browser.new_page(viewport={"width": 390, "height": 844}, service_workers="block")
    page.set_default_timeout(90000)
    expect.set_options(timeout=45000)
    page.route("**/*", local_only)
    errors = []
    page.on("pageerror", lambda error: errors.append(error.stack))

    visit("/")
    check_widths()
    page.get_by_label("Toggle menu").click()
    fail_once("http://localhost:3036/api/events")
    page.locator("nav").get_by_role("link", name="Events", exact=True).click()
    page.get_by_role("alert").get_by_text("Try Again").click()
    title = page.get_by_text("Campus Robotics", exact=True).first
    expect(title).to_be_visible()
    page.locator(".events-screen input").first.fill("absent-from-demo")
    page.get_by_text("Clear search").click()
    expect(title).to_be_visible()
    check_widths()
    title.click()
    expect(page.locator(".event-title")).to_have_text("Campus Robotics")
    check_widths()
    page.locator(".mobile-back-button").click()
    expect(page).to_have_url("http://localhost:5173/events")
    print("Visitor menu, retry, search reset and Back passed")

    visit("/map")
    page.locator("#map svg").first.wait_for()
    check_widths()
    visit("/crowd-management")
    expect(page.locator(".stat-value").first).to_have_text("831")
    check_widths()
    page.get_by_label("Building", exact=True).select_option("B13")
    expect(page.get_by_text("62 of 200", exact=False)).to_be_visible()

    visit("/dashboard/overview")
    page.fill("input[type=email]", "demo@example.invalid")
    page.fill("input[type=password]", "DemoOnly-227")
    # React StrictMode may issue duplicate mount requests. Fail until retry.
    metric = "**/api/analytics/total-visitors?buildingId=B13"
    page.route(metric, lambda route: route.fulfill(status=503, json={}))
    page.click("button[type=submit]")
    expect(page.get_by_role("alert")).to_be_visible()
    page.unroute(metric)
    page.get_by_text("Get Data", exact=True).click()
    expect(page.get_by_text("62", exact=True).first).to_be_visible()
    check_widths()
    toggle = page.get_by_label("Toggle navigation menu")
    toggle.click()
    expect(toggle).to_have_attribute("aria-expanded", "true")
    toggle.click()
    print("Organizer retry and drawer passed")
    assert not errors, errors
    browser.close()
