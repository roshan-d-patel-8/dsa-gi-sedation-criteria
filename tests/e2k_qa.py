"""Focused browser checks for the E2K guide. Set VISUAL_QA_URL for Pages."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

base = os.environ.get("VISUAL_QA_URL", "http://127.0.0.1:5199")
output = Path(os.environ.get("VISUAL_QA_OUTPUT", "/private/tmp/e2k-browser-qa"))
output.mkdir(parents=True, exist_ok=True)
bookmarks = {
    "https://wnht.kp.org/wnht/proj-econsult-KPHC?switcher=overview",
    "https://kp-ncal.bravais.com/document/108390/preview",
    "https://kp-ncal.bravais.com/document/104885/preview?page=Item1&section=9df21900-e1f5-4fa3-9cf8-a4162c11048c",
    "https://kp-ncal.bravais.com/document/116059/preview?page=Item1",
    "https://kp-ncal.bravais.com/document/115346/preview?page=Item1",
}
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (1440, 390, 320):
        page = browser.new_page(viewport={"width": width, "height": 900}, has_touch=width < 500)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base)
        tab = page.locator("#e2k-tab")
        if width < 500:
            tab.tap()
        else:
            page.locator("#dtm-tab").focus()
            page.keyboard.press("ArrowRight")
        guide = page.get_by_role("tabpanel", name="E2K", exact=False)
        expect(tab).to_have_attribute("aria-selected", "true")
        expect(guide.get_by_role("heading", level=1)).to_have_text("From eConsult to KP Compass")
        page.reload()
        expect(guide.locator("time")).to_have_attribute("datetime", "2026-12-16")
        assert guide.locator("img").evaluate("async el => {await el.decode(); return el.naturalWidth > 0}")
        assert bookmarks.issubset(set(guide.locator("a").evaluate_all("els=>els.map(e=>e.href)")))
        expect(guide.locator("#e2k-help a")).to_have_attribute("href", "https://kp.service-now.com/sp")
        expect(guide.locator("#e2k-help")).to_contain_text("Ahilan Arulanandan")
        expect(guide.locator("#e2k-help")).to_contain_text("Roshan Patel")
        page.screenshot(path=output / f"e2k-{width}.png", full_page=True)
        expect(guide.locator(".e2k-workflow")).to_have_count(3)
        expect(guide.locator(".e2k-question")).to_have_count(6)
        for summary in guide.locator("summary").all():
            if width < 500:
                summary.tap()
            else:
                summary.focus()
                page.keyboard.press("Enter")
            assert summary.evaluate("el=>el.parentElement.open")
        for anchor in guide.get_by_role("navigation").get_by_role("link").all():
            anchor.click()
            target = guide.locator(anchor.get_attribute("href"))
            expect(target).to_be_in_viewport()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        assert not errors, errors
        page.close()
    browser.close()
print("E2K tab, direct reload, workflows, FAQ, resources and navigation passed at 1440, 390 and 320 px.")
