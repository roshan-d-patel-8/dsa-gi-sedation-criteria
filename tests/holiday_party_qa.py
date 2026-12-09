"""Verify the holiday flyer and event interactions in December's calendar."""
import os
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from playwright.sync_api import expect, sync_playwright

BASE_URL = os.environ.get("VISUAL_QA_URL", "http://127.0.0.1:5173/")
OUTPUT = Path(os.environ.get("VISUAL_QA_OUTPUT", "/private/tmp/gi-holiday-party-qa"))
EVENT_LINK = "gi-holiday-party"
PARTY_DATE = "2026-12-19T18:00:00-08:00"
PARTY_ADDRESS = "1551 Marchbanks Dr, Walnut Creek, CA 94598"


def destination_url(section):
    parts = urlsplit(BASE_URL)
    params = dict(parse_qsl(parts.query), section=section)
    return urlunsplit(parts._replace(query=urlencode(params)))


def check_party(page, width, height, touch):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
    page.goto(destination_url("december-meeting-announcements"), wait_until="networkidle")
    december = page.get_by_role("grid", name="December 2026", exact=True)
    day = december.get_by_role("gridcell", name="December 2026 19: GI Holiday Party", exact=True)
    marker = day.get_by_role("button", name="GI Holiday Party, Sat · Dec 19, 2026 · 6 PM, The Greenery", exact=True)
    expect(marker).to_be_visible()
    marker.scroll_into_view_if_needed()
    if not touch:
        marker.hover()
        tooltip = page.locator("#" + marker.get_attribute("aria-describedby"))
        expect(tooltip).to_be_visible()
        expect(tooltip.locator("time")).to_have_attribute("datetime", PARTY_DATE)
        assert tooltip.locator("img").evaluate("async el => {await el.decode(); return el.naturalWidth === 1752 && el.naturalHeight === 2336}")

    marker.tap() if touch else marker.click()
    dialog = page.get_by_role("dialog", name="GI Holiday Party details", exact=True)
    expect(dialog).to_be_visible()
    dialog.evaluate("element => Promise.all(element.getAnimations().map(animation => animation.finished))")
    flyer = dialog.get_by_role("img", name="GI Holiday Party event infographic")
    assert flyer.evaluate("async el => {await el.decode(); return el.naturalWidth === 1752 && el.naturalHeight === 2336}")
    expect(dialog.locator("time")).to_have_attribute("datetime", PARTY_DATE)
    expect(dialog.get_by_text("The Greenery", exact=True)).to_be_visible()
    expect(dialog.get_by_text(PARTY_ADDRESS, exact=True)).to_be_in_viewport(ratio=1)
    assert dialog.evaluate("el => el.scrollHeight <= el.clientHeight + 1")
    box = dialog.bounding_box()
    assert box and box["x"] >= 0 and box["y"] >= 0 and box["x"] + box["width"] <= width + 1 and box["y"] + box["height"] <= height + 1, box
    box = flyer.bounding_box()
    assert box and abs(box["width"] / box["height"] - .75) < .01, box
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    page.screenshot(path=OUTPUT / f"holiday-party-{width}.png")

    close = dialog.get_by_role("button", name="Close event details")
    expect(close).to_be_focused()
    close.tap() if touch else close.click()
    expect(dialog).to_have_count(0)
    expect(marker).to_be_focused()
    marker.tap() if touch else marker.click()
    page.keyboard.press("Escape")
    expect(dialog).to_have_count(0)
    expect(marker).to_be_focused()

    next_month = page.get_by_role("button", name="Next month", exact=True)
    next_month.tap() if touch else next_month.click()
    expect(page.get_by_role("grid", name="January 2027", exact=True)).to_be_visible()
    expect(marker).to_have_count(0)
    page.goto(destination_url(EVENT_LINK), wait_until="networkidle")
    expect(dialog).to_be_visible()
    expect(page.locator(f'[data-calendar-art-event="{EVENT_LINK}"]')).to_have_attribute("data-update-arrival", EVENT_LINK)
    expect(dialog.get_by_text(PARTY_ADDRESS, exact=True)).to_be_visible()
    assert not errors, errors
    print(f"{width}px: poster, exact date and venue, month isolation, dismissal, direct link and focus passed.")


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        for width, height in [(1440, 1000), (390, 844), (320, 568)]:
            touch = width < 500
            page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch, is_mobile=touch)
            check_party(page, width, height, touch)
            page.close()
        browser.close()
