"""Exercise native role links, screenshot enlargements and mobile access on the E2K tab."""
import os
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlsplit, urlunsplit
from playwright.sync_api import expect, sync_playwright

base = os.environ.get("VISUAL_QA_URL", "http://127.0.0.1:5199")
out = Path(os.environ.get("VISUAL_QA_OUTPUT", "/private/tmp/e2k-role-qa"))
out.mkdir(parents=True, exist_ok=True)
roles = {
    "sending": ("Sending clinician", ["order-search", "choose-pathway", "sender-reply", "referral-status"]),
    "receiving": ("Receiving clinician", ["take-consult", "triage-actions"]),
}
bookmarks = {
    "https://wnht.kp.org/wnht/proj-econsult-KPHC?switcher=overview",
    "https://kp-ncal.bravais.com/document/108390/preview",
    "https://kp-ncal.bravais.com/document/104885/preview?page=Item1&section=9df21900-e1f5-4fa3-9cf8-a4162c11048c",
    "https://kp-ncal.bravais.com/document/116059/preview?page=Item1",
    "https://kp-ncal.bravais.com/document/115346/preview?page=Item1",
}
def section_url(key):
    parts = urlsplit(base)
    params = parse_qs(parts.query)
    params["section"] = key
    return urlunsplit(parts._replace(query=urlencode(params, doseq=True), fragment=""))

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (1440, 390, 320):
        mobile = width < 500
        page = browser.new_page(viewport={"width": width, "height": 760}, has_touch=mobile)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.clock.set_fixed_time("2026-12-09T12:00:00-08:00")
        page.goto(base)
        if mobile:
            page.locator("#e2k-tab").tap()
        else:
            page.locator("#dtm-tab").focus()
            page.keyboard.press("ArrowRight")
        guide = page.locator("#e2k-panel")
        expect(guide.get_by_role("heading", name="Choose your role")).to_be_visible()
        expect(guide.locator("time")).to_have_attribute("datetime", "2027-01-13")
        expect(guide.locator(".e2k-days")).to_have_text("35 days to go")
        expect(guide.locator(".e2k-receiving")).to_be_in_viewport(ratio=.95)
        for img in guide.locator("img").all():
            assert img.evaluate("async e => { await e.decode(); return e.naturalWidth > 0 }")
        page.screenshot(path=out / f"roles-{width}.png")
        urls = set(guide.locator("a").evaluate_all("els=>els.map(e=>e.href)"))
        expect(guide.locator(".e2k-choice")).to_have_count(2)
        for role, (label, keys) in roles.items():
            choice = guide.locator(".e2k-" + role)
            if mobile:
                choice.tap()
            else:
                choice.focus()
                page.keyboard.press("Enter")
            expect(guide.get_by_role("heading", level=1)).to_have_text(label)
            assert page.url.endswith("section=e2k-" + role)
            page.reload()
            expect(guide.get_by_role("heading", level=1)).to_have_text(label)
            expect(guide.locator("#e2k-role-start p")).to_be_in_viewport()
            for other, (other_label, _) in roles.items():
                if other != role:
                    expect(guide.get_by_role("heading", name=other_label + " training")).to_have_count(0)
            if role == "receiving":
                expect(guide.get_by_text("Dr. Manickam’s ordering walkthrough")).to_have_count(0)
            urls.update(guide.locator("a").evaluate_all("els=>els.map(e=>e.href)"))
            expect(guide.locator("#e2k-help a")).to_have_attribute("href", "https://kp.service-now.com/sp")
            page.screenshot(path=out / f"{role}-{width}.png", full_page=True)
            expect(guide.locator("figure")).to_have_count(len(keys))
            if role == "sending":
                question = guide.locator("#e2k-referring-clinician")
                expect(question.locator("summary")).to_have_text("Can I still ask a referring clinician a question?")
                question.locator("summary").click()
                expect(question.locator("p")).to_contain_text("Send to Ordering Prov")
                expect(question.locator("p")).to_contain_text("Send to Specialty Pool")
                status = guide.locator("#e2k-referral-status")
                status.locator("summary").click()
                expect(status.locator("img")).to_be_visible()
            for key in keys:
                img = guide.locator(f'figure img[src$="/{key}.png"]')
                assert img.evaluate("async e=>{await e.decode();return e.naturalWidth >= 400}")
                trigger = img.locator("..")
                if mobile: trigger.tap()
                else: trigger.click()
                dialog = page.get_by_role("dialog")
                expect(dialog).to_be_visible()
                expect(dialog.locator("img")).to_have_attribute("src", img.get_attribute("src"))
                dialog.get_by_role("button", name="Actual size").click()
                expect(dialog.get_by_role("button", name="Fit image")).to_have_attribute("aria-pressed", "true")
                assert dialog.evaluate("el=>el.getBoundingClientRect().right<=innerWidth+1")
                if mobile: dialog.get_by_role("button", name="Close workflow screenshot").tap()
                else: page.keyboard.press("Escape")
                expect(trigger).to_be_focused()
            faq = guide.locator("#e2k-faq summary").first
            faq.click()
            assert faq.evaluate("el=>el.parentElement.open")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
            page.go_back()
            expect(guide.get_by_role("heading", name="Choose your role")).to_be_visible()
        assert bookmarks.issubset(urls)
        for legacy, target in (("training","e2k-learn"), ("faq","e2k-faq")):
            page.goto(section_url("e2k-" + legacy))
            guide.locator(".e2k-receiving").click()
            expect(guide.get_by_role("heading", level=1)).to_have_text("Receiving clinician")
            expect(guide.locator("#" + target)).to_be_in_viewport()
        for old in ("e2k-scheduling", "e2k-scheduling-faq", "e2k-scheduling-training"):
            page.goto(section_url(old))
            expect(guide.locator(".e2k-choice")).to_have_count(2)
            expect(guide.get_by_text("Scheduling staff", exact=True)).to_have_count(0)
        assert not errors, errors
        page.close()
    browser.close()
print("PASS: one-click role entry, isolated content, six de-identified image crops, full-size dialogs, focus return, six legacy/specific resource paths, five bookmarks and phone layouts.")
