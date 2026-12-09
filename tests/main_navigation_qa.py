"""Check all six main tabs and the E2K escalation message across breakpoints."""
import os
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from playwright.sync_api import expect, sync_playwright


BASE = os.environ.get("VISUAL_QA_URL", "http://127.0.0.1:5173/")
OUTPUT = Path(os.environ.get("VISUAL_QA_OUTPUT", "/private/tmp/dsa-gi-main-navigation"))
ESCALATION = "Is E2K feeling like Y2K? Please Teams Ahilan and Roshan and we will take it up the chain!"


def url(**params):
    parts = urlsplit(BASE)
    query = dict(parse_qsl(parts.query), **params)
    return urlunsplit(parts._replace(query=urlencode(query)))


def activate(locator, touch):
    locator.tap() if touch else locator.click()


def check_message(page):
    panel = page.locator("#e2k-help")
    expect(panel.locator("p")).to_have_text(ESCALATION)
    expect(panel.get_by_role("link", name="Open ServiceNow@KP")).to_have_attribute("href", "https://kp.service-now.com/sp")


def check_layout(page, width, touch):
    page.clock.set_fixed_time("2026-12-09T12:00:00-08:00")
    page.goto(url(), wait_until="networkidle")
    header = page.locator(".site-header")
    strip = page.get_by_role("tablist", name="DSA GI reference sections")
    tabs = strip.get_by_role("tab")
    expect(tabs).to_have_count(6)
    assert strip.evaluate("el => el.scrollWidth === el.clientWidth && el.scrollLeft === 0")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    boxes = [tab.bounding_box() for tab in tabs.all()]
    assert all(box["x"] >= 0 and box["x"] + box["width"] <= width + 1 and box["height"] >= 44 for box in boxes), boxes
    for selector in ("#coverage-tab strong", "#e2k-tab strong"):
        assert page.locator(selector).evaluate("element => { const range = document.createRange(); range.selectNodeContents(element); return range.getClientRects().length === 1; }")
    if width <= 780:
        assert abs(boxes[0]["y"] - boxes[2]["y"]) < 1 and abs(boxes[3]["y"] - boxes[5]["y"]) < 1, boxes
        assert boxes[2]["y"] + boxes[2]["height"] <= boxes[3]["y"], boxes
        updates = header.get_by_role("link", name="What's New").bounding_box()
        brand = header.locator(".brand > span").bounding_box()
        zoom = header.get_by_role("button", name="Zoom page, currently 100%").bounding_box()
        assert brand["x"] + brand["width"] <= updates["x"] and updates["x"] + updates["width"] <= zoom["x"], (brand, updates, zoom)
    else:
        assert max(box["y"] for box in boxes) - min(box["y"] for box in boxes) <= 1
    page.screenshot(path=OUTPUT / f"main-tabs-{width}.png")

    for index, panel_id in enumerate(("home", "sedation", "coverage", "orientation", "dtm", "e2k")):
        tab = tabs.nth(index)
        expect(tab).to_be_in_viewport(ratio=.99)
        activate(tab, touch)
        expect(tab).to_have_attribute("aria-selected", "true")
        expect(page.locator(f"#{panel_id}-panel")).to_be_visible()
        assert strip.evaluate("el => el.scrollLeft === 0")
    check_message(page)

    page.keyboard.press("Home")
    expect(tabs.first).to_be_focused()
    expect(tabs.first).to_have_attribute("aria-selected", "true")
    page.keyboard.press("End")
    expect(tabs.last).to_be_focused()
    page.keyboard.press("ArrowLeft")
    expect(page.locator("#dtm-tab")).to_be_focused()
    page.keyboard.press("ArrowRight")
    expect(tabs.last).to_be_focused()

    for guide in ("e2k-sending", "e2k-receiving"):
        page.goto(url(section=guide))
        check_message(page)

    page.goto(url(section="e2k-escalations"))
    check_message(page)
    panel = page.locator("#e2k-help")
    expect(panel).to_have_attribute("data-update-arrival", "e2k-escalations")
    assert panel.bounding_box()["y"] >= header.bounding_box()["height"] - 1

    page.goto(url(section="bedside-egd-orders"))
    target = page.locator("#bedside-egd-orders")
    expect(target).to_have_attribute("data-update-arrival", "bedside-egd-orders")
    orientation = page.locator(".orientation-tools")
    assert target.bounding_box()["y"] >= orientation.bounding_box()["y"] + orientation.bounding_box()["height"] - 1
    assert orientation.bounding_box()["y"] >= header.bounding_box()["height"] - 1
    if width == 390:
        page.evaluate("localStorage.setItem('dsa-gi-page-zoom', '140')")
        page.reload()
        expect(target).to_have_attribute("data-update-arrival", "bedside-egd-orders")
        assert target.bounding_box()["y"] >= orientation.bounding_box()["y"] + orientation.bounding_box()["height"] - 1
        assert orientation.bounding_box()["y"] >= header.bounding_box()["height"] - 1
        assert strip.evaluate("el => el.scrollWidth === el.clientWidth")
    print(f"{width}px: all main tabs, keyboard, E2K copy and sticky deep links passed.")


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        for width in (320, 390, 768, 781, 1024, 1121, 1281, 1440):
            touch = width <= 780
            page = browser.new_page(viewport={"width": width, "height": 844}, has_touch=touch, is_mobile=touch)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            check_layout(page, width, touch)
            assert not errors, errors
            page.close()
        browser.close()
