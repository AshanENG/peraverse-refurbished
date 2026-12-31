"""Capture local Gate D UI evidence. Run after seeding the disposable database."""
import base64
import subprocess
import tempfile
import time
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

OUT = Path("showcase/phase-e")
OUT.mkdir(parents=True, exist_ok=True)
BASE = "http://localhost:5173"
WIDTH, HEIGHT = 1440, 900


def traffic(mode):
    subprocess.run(["node", "demo/run.cjs", mode], check=True)


def snap(name, crowd=False):
    page.mouse.move(1, 1)
    page.wait_for_timeout(1400)
    options = {}
    if crowd:
        box = page.locator(".summary-card").bounding_box()
        options["clip"] = dict(x=0, y=0, width=WIDTH, height=int(box["y"] + box["height"] + 24))
        options["full_page"] = True
    page.screenshot(path=OUT / (name + ".png"), **options)
    print("Captured", name, page.url)


def navigate(label):
    page.locator("nav").get_by_role("link", name=label, exact=True).click()


def crowd_check(active, total):
    expect(page.locator(".stat-value").first).to_have_text(str(total))
    expect(page.get_by_text(f"{active} of 200", exact=False)).to_be_visible()
    expect(page.get_by_text(f"12:00 ({active})", exact=False)).to_be_visible()


def record(frame):
    cdp.send("Page.screencastFrameAck", {"sessionId": frame["sessionId"]})
    path = Path(folder) / f"{len(frames):06}.jpg"
    path.write_bytes(base64.b64decode(frame["data"]))
    frames.append((frame["metadata"]["timestamp"], path))


def encode():
    # Preserve capture timing, including still periods between browser repaints.
    manifest = Path(folder) / "frames.txt"
    with manifest.open("w") as stream:
        for i, (start, path) in enumerate(frames):
            end = frames[i + 1][0] if i + 1 < len(frames) else time.time()
            stream.write(f"file '{path}'\nduration {max(0, end-start):.5f}\n")
        stream.write(f"file '{frames[-1][1]}'\n")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0",
                    "-i", str(manifest), "-an", "-vf", "fps=24", "-pix_fmt", "yuv420p",
                    "-c:v", "libx264", "-threads", "2", "-preset", "veryfast", "-crf", "18",
                    "-movflags", "+faststart", str(OUT / "walkthrough.mp4")], check=True)


with sync_playwright() as pw, tempfile.TemporaryDirectory() as folder:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-proxy-server"])
    page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1,
                            timezone_id="UTC", locale="en-US", service_workers="block")
    page.route("**/*", lambda r: r.continue_() if urlparse(r.request.url).hostname
               in {"127.0.0.1", "localhost"} else r.abort())
    page.set_default_timeout(60000)
    expect.set_options(timeout=45000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    print("Chromium", browser.version, WIDTH, HEIGHT, "UTC")
    traffic("normal")
    page.goto(BASE + "/dashboard/overview", wait_until="domcontentloaded")
    page.fill("input[type=email]", "demo@example.invalid")
    page.fill("input[type=password]", "DemoOnly-227")
    page.click("button[type=submit]")
    expect(page.get_by_text("62", exact=True).first).to_be_visible()
    snap("overview-normal")

    page.goto(BASE, wait_until="domcontentloaded")
    page.wait_for_function('document.querySelector("video")?.currentTime > 0.5')
    snap("home")
    navigate("Events")
    title = page.get_by_text("Campus Robotics", exact=True).first
    expect(title).to_be_visible()
    snap("events")
    title.click()
    expect(page.locator(".event-title")).to_have_text("Campus Robotics")
    snap("details")
    navigate("Map")
    page.locator("#map svg").first.wait_for()
    page.wait_for_timeout(900)
    frames = []
    cdp = page.context.new_cdp_session(page)
    cdp.on("Page.screencastFrame", record)
    cdp.send("Page.startScreencast", {"format": "jpeg", "quality": 93})
    page.wait_for_timeout(1000)
    page.locator(".map-search-input:visible").press_sequentially("robotics", delay=110)
    page.locator(".map-search-result:visible").first.wait_for()
    snap("map-search")
    page.locator(".map-search-result:visible").first.click()
    page.locator("[aria-label=Navigate]:visible").wait_for()
    page.wait_for_timeout(1200)
    page.click("[aria-label=Navigate]:visible")
    expect(page.locator(".leaflet-route-pane path")).to_have_count(3)
    snap("map-route")
    navigate("Crowd Management")
    page.get_by_label("Building", exact=True).select_option("B13")
    crowd_check(62, 831)
    snap("crowd-normal", True)
    try:
        traffic("peak")
        crowd_check(182, 2595)
        snap("crowd-peak", True)
        page.wait_for_timeout(1400)
        page.goto(BASE + "/dashboard/overview", wait_until="domcontentloaded")
        expect(page.get_by_text("182", exact=True).first).to_be_visible()
        snap("overview-peak")
        page.wait_for_timeout(1700)
    finally:
        cdp.send("Page.stopScreencast")
        traffic("normal")
    page.get_by_text("Get Data", exact=True).click()
    expect(page.get_by_text("62", exact=True).first).to_be_visible()
    print("Restored B13 to 62", "frames", len(frames), "errors", errors)
    browser.close()
    assert not errors, errors
    encode()
