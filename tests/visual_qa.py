import os
import re
from datetime import date, datetime
from zoneinfo import ZoneInfo
from pathlib import Path

from playwright.sync_api import sync_playwright
from medication_qa import assert_medication_holds
from sedation_qa import assert_sedation_clarifications
from path_workflow_qa import assert_path_workflow
from orientation_qa import assert_section_foldout_toggle, assert_all_section_foldout_toggles, assert_outside_kp_referrals
from changelog_qa import assert_change_log
from meeting_notes_qa import assert_meeting_notes
from adenoma_erbe_qa import assert_adenoma_erbe
from acls_qa import assert_acls
from thanksgiving_qa import assert_thanksgiving


OUTPUT = Path(os.environ.get("VISUAL_QA_OUTPUT", "/private/tmp/dsa-gi-visual-qa"))
BASE_URL = os.environ.get("VISUAL_QA_URL", "http://127.0.0.1:5173")
OUTPUT.mkdir(parents=True, exist_ok=True)
CARD_HEADINGS = [
    "Optiflow",
    "MAC",
    "MAC + POM",
    "Operating room",
    "Pleasanton exclusions",
    "Remimazolam",
]
PROVIDERS = [
    "Suk Seo",
    "Maureen Morgan",
    "Dan Chung",
    "Erina Foster",
    "Courtney Gonzales",
    "Arun Suryaprasad",
    "Roshan Patel",
    "Kay Ozeki",
    "Patrick McKenzie",
    "Simon Chan",
    "Omar Al-Shuwaykh",
    "Sabrina Han",
    "Steve Cheng",
    "Ahilan Arulanandan",
    "Ed Ouyang",
    "Kirsten Regalia",
    "T.R. Levin",
    "Liz Clark",
    "Anish Patel",
    "Aysha Aslam",
    "Jay Garuda",
    "Ying Wang",
    "Jag Mathur",
    "Sammy Tesfay",
    "Mariel Bailey",
]


def capture_console_errors(page):
    errors = []
    page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
    return errors


def assert_tabs(page):
    assert page.get_by_role("tab").count() == 6
    assert page.get_by_role("tab", name="Calendar", exact=True).is_visible()
    assert page.get_by_role("tab", name="Procedure Sedation Criteria", exact=False).is_visible()
    podlets_tab = page.get_by_role("tab", name="Podlets", exact=False)
    assert podlets_tab.is_visible()
    assert page.get_by_role("tab", name="Field Guide", exact=False).is_visible()
    assert page.get_by_role("tab", name="Desktop Medicine", exact=False).is_visible()
    label = podlets_tab.locator("strong")
    expected_font_size = 12 if page.viewport_size["width"] <= 680 else 15
    assert float(label.evaluate("element => parseFloat(getComputedStyle(element).fontSize)")) >= expected_font_size
    for tab_label in page.locator(".folder-tab:not(.folder-tab-home) > strong").all():
        assert tab_label.evaluate("element => element.scrollWidth <= element.clientWidth + 1 && element.scrollHeight <= element.clientHeight + 1")
        assert tab_label.evaluate("element => getComputedStyle(element).textOverflow !== 'ellipsis'")


def assert_global_zoom(page, mobile=False):
    zoom_trigger = page.get_by_role("button", name="Zoom page", exact=False)
    assert zoom_trigger.is_visible()
    assert zoom_trigger.get_attribute("aria-expanded") == "false"
    zoom_trigger.click()
    zoom_panel = page.get_by_role("group", name="Page zoom controls", exact=True)
    assert zoom_panel.is_visible()
    assert zoom_panel.locator("output").inner_text() == "100%"
    assert zoom_panel.get_by_role("button", name="Reset to 100%", exact=True).is_disabled()
    zoom_panel.get_by_role("button", name="Zoom in", exact=True).click()
    surface = page.locator(".page-zoom-surface")
    assert surface.get_attribute("data-zoom") == "110"
    assert surface.evaluate("element => getComputedStyle(element).zoom") == "1.1"
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1")
    assert zoom_panel.locator("output").inner_text() == "110%"
    page.screenshot(path=OUTPUT / ("dsa-gi-zoom-control-mobile.png" if mobile else "dsa-gi-zoom-control-desktop.png"), full_page=False)
    page.keyboard.press("Escape")
    assert zoom_panel.count() == 0

    for tab_name in ["Calendar", "Procedure Sedation Criteria", "Podlets", "Field Guide", "Desktop Medicine"]:
        page.get_by_role("tab", name=tab_name, exact=False).click()
        assert page.get_by_role("button", name="Zoom page, currently 110%", exact=True).is_visible()
        assert page.locator(".page-zoom-surface").get_attribute("data-zoom") == "110"

    page.reload()
    page.wait_for_load_state("networkidle")
    assert page.get_by_role("button", name="Zoom page, currently 110%", exact=True).is_visible()
    page.get_by_role("button", name="Zoom page, currently 110%", exact=True).click()
    page.get_by_role("button", name="Reset to 100%", exact=True).click()
    assert page.locator(".page-zoom-surface").get_attribute("data-zoom") == "100"
    assert page.evaluate("localStorage.getItem('dsa-gi-page-zoom')") == "100"
    page.keyboard.press("Escape")


def calendar_preview_for(page, marker):
    return page.locator(f"#{marker.get_attribute('aria-describedby')}")


def assert_preview_in_viewport(page, marker):
    preview = calendar_preview_for(page, marker)
    assert preview.is_visible()
    box = preview.bounding_box()
    assert box["x"] >= 11
    assert box["y"] >= 11
    assert box["x"] + box["width"] <= page.viewport_size["width"] - 11
    assert box["y"] + box["height"] <= page.viewport_size["height"] - 11


def assert_home(page):
    assert page.get_by_role("heading", name="Countdowns!", exact=True).count() == 0
    assert page.get_by_text("The next markers on the map.", exact=True).count() == 0
    assert page.locator(".calendar-tab-icon").is_visible()
    today = datetime.now(ZoneInfo("America/Los_Angeles")).date()
    milestone_dates = ["2026-09-28", "2026-10-02", "2026-10-17", "2026-10-19", "2026-10-21", "2026-11-02", "2027-01-13"]
    upcoming_dates = [value for value in milestone_dates if date.fromisoformat(value) > today]
    assert page.locator(".countdown-card").count() == len(upcoming_dates)
    assert page.locator(".countdown-card time").evaluate_all("elements => elements.map(element => element.dateTime)") == upcoming_dates
    assert page.locator(".countdown-number strong").evaluate_all("elements => elements.every(element => Number(element.textContent) > 0)")
    if "2026-10-21" in upcoming_dates:
        survey = page.get_by_role("button", name=re.compile("2026 TPMG POS and JAMM Survey"))
        assert survey.is_visible()
        survey.click()
        dialog = page.get_by_role("dialog", name="2026 TPMG POS and JAMM Survey", exact=True)
        link = dialog.get_by_role("link", name="Take the survey", exact=False)
        assert link.get_attribute("href") == "https://tpmghr.kp.org/physician-opinion-survey"
        assert link.get_attribute("target") == "_blank"
        page.get_by_role("button", name="Close milestone details", exact=True).click()
    assert page.get_by_text("Sheikah Slate", exact=False).count() == 0
    assert page.locator(".countdown-strip").get_by_text("Tom Haddad — last on-site day", exact=True).count() == 0
    assert page.locator(".countdown-strip").get_by_text("Thu · Sep 17, 2026", exact=True).count() == 0
    if "2027-01-13" in upcoming_dates:
        assert page.locator(".countdown-strip").get_by_role("button", name=re.compile("E2K — GI go-live")).is_visible()
    assert page.get_by_text("Rest of 2026", exact=True).count() == 0
    assert page.get_by_text("September—December", exact=True).count() == 0
    current_month = datetime.now(ZoneInfo("America/Los_Angeles")).month
    opening_month = date(2026, current_month, 1).strftime("%B %Y")
    assert page.get_by_role("grid", name=opening_month, exact=True).is_visible()
    # Select September explicitly for the existing source-content and resource checks.
    navigation = "Previous month" if current_month > 9 else "Next month"
    for _ in range(abs(current_month - 9)):
        page.get_by_role("button", name=navigation, exact=True).click()
    assert page.locator(".calendar-controls").get_by_text("September 2026", exact=True).count() == 1
    assert page.get_by_role("grid", name="September 2026", exact=True).is_visible()
    announcements = page.locator(".calendar-announcements")
    assert announcements.get_attribute("aria-label") == "Announcements and department meeting resources for September 2026"
    assert announcements.get_by_role("heading", name="Announcements", exact=True).is_visible()
    assert announcements.locator(".announcement-card").count() == 2
    assert announcements.get_by_text("Pharmacy Authorization form for Desktop Medicine", exact=True).is_visible()
    assert announcements.get_by_text("Due Sep 14", exact=True).get_attribute("datetime") == "2026-09-14"
    assert announcements.get_by_text("NCAL GI 2-hour TPIP makeup", exact=True).is_visible()
    assert announcements.get_by_text("Nov 5 · 6–8 PM", exact=True).get_attribute("datetime") == "2026-11-05T18:00:00-08:00"
    assert page.locator(".calendar-weekday").count() == 7
    assert page.locator(".calendar-day:not(.calendar-day-empty)").count() == 30
    assert page.locator(".birthday-marker").count() == 4
    assert page.get_by_label("Happy Birthday, Steve Cheng!", exact=True).is_visible()
    assert page.get_by_label("Happy Birthday, Sammy Tesfay!", exact=True).is_visible()
    assert page.get_by_label("Happy Birthday, Ahilan Arulanandan!", exact=True).is_visible()
    assert page.get_by_label("Happy Birthday, Tom Haddad!", exact=True).is_visible()
    farewell = page.get_by_label("Tom's Farewell Happy Hour, Thu · Sep 10, 2026, Barebottle Brewing Co. · Walnut Creek Taproom & Kitchen", exact=True)
    assert farewell.is_visible()
    assert page.locator(".calendar-social-marker").count() == 1
    assert page.get_by_role("gridcell", name="September 2026 10: Tom's Farewell Happy Hour", exact=True).is_visible()
    assert float(page.locator(".calendar-controls strong").evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 24
    assert float(page.locator(".calendar-weekday").first.evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 10
    assert float(page.locator(".calendar-day > time").first.evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 13
    assert page.get_by_role("gridcell", name="September 2026 17: Tom Haddad — last on-site day", exact=True).count() == 0
    assert page.get_by_role("gridcell", name="September 2026 18", exact=True).is_visible()
    assert page.get_by_role("button", name="Previous month", exact=True).is_enabled()
    assert page.get_by_role("button", name="Next month", exact=True).is_enabled()


def assert_department_meeting_resource(page, mobile=False):
    resources = page.locator(".department-resources")
    assert resources.get_by_role("heading", name="Department meeting resources", exact=True).is_visible()
    assert resources.get_by_text("September 2026", exact=True).is_visible()
    assert resources.locator(".department-resource-card").count() == 2
    resource_button = resources.get_by_role("button", name="Open The Four Habits presentation, 19 slides", exact=True)
    assert resource_button.is_visible()
    assert resource_button.get_by_text("The Four Habits", exact=True).is_visible()
    assert resource_button.get_by_text("A user’s guide for difficult conversations.", exact=True).is_visible()
    cover = resource_button.locator("img")
    assert cover.evaluate("image => image.decode().then(() => image.naturalWidth === 2560 && image.naturalHeight === 1440)")
    resource_button.scroll_into_view_if_needed()
    page.screenshot(path=OUTPUT / ("dsa-gi-department-resource-card-mobile.png" if mobile else "dsa-gi-department-resource-card-desktop.png"), full_page=False)

    resource_button.click()
    viewer = page.get_by_role("dialog", name="The Four Habits", exact=True)
    assert viewer.is_visible()
    assert page.locator("body").get_attribute("class") == "presentation-open"
    assert viewer.get_by_text("Slide 1 of 19", exact=True).is_visible()
    slide_title = viewer.get_by_text("The Four Habits — A user’s guide for difficult conversations", exact=True)
    assert slide_title.count() == 1
    assert slide_title.is_hidden() if mobile else slide_title.is_visible()
    slide = viewer.locator(".presentation-slide img")
    assert slide.get_attribute("src").endswith("/department-meeting-resources/2026-09/the-four-habits/slide-01.webp")
    assert slide.evaluate("image => image.decode().then(() => image.naturalWidth === 2560 && image.naturalHeight === 1440)")
    assert viewer.get_by_role("progressbar", name="Presentation progress", exact=True).get_attribute("aria-valuenow") == "1"
    assert viewer.get_by_role("button", name="Previous slide", exact=True).is_disabled()

    viewer.get_by_role("button", name="Advance to slide 2", exact=True).click()
    viewer.get_by_text("Slide 2 of 19", exact=True).wait_for(state="visible")
    page.keyboard.press("ArrowRight")
    viewer.get_by_text("Slide 3 of 19", exact=True).wait_for(state="visible")
    page.keyboard.press("End")
    viewer.get_by_text("Slide 19 of 19", exact=True).wait_for(state="visible")
    assert viewer.get_by_role("button", name="Next slide", exact=True).is_disabled()
    page.keyboard.press("Home")
    viewer.get_by_text("Slide 1 of 19", exact=True).wait_for(state="visible")

    if not mobile:
        viewer.get_by_role("button", name="Enter full screen", exact=True).click()
        viewer.get_by_role("button", name="Exit full screen", exact=True).wait_for(state="visible")
        assert viewer.evaluate("element => document.fullscreenElement === element || element.classList.contains('is-fallback-fullscreen')")
        page.screenshot(path=OUTPUT / "dsa-gi-four-habits-viewer-fullscreen-desktop.png", full_page=False)
        viewer.get_by_role("button", name="Exit full screen", exact=True).click()
        viewer.get_by_role("button", name="Enter full screen", exact=True).wait_for(state="visible")
    else:
        viewer_dimensions = viewer.evaluate("element => ({ width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height, viewportWidth: innerWidth, viewportHeight: innerHeight })")
        assert abs(viewer_dimensions["width"] - viewer_dimensions["viewportWidth"]) < 1, viewer_dimensions
        assert abs(viewer_dimensions["height"] - viewer_dimensions["viewportHeight"]) < 1, viewer_dimensions

    page.screenshot(path=OUTPUT / ("dsa-gi-four-habits-viewer-mobile.png" if mobile else "dsa-gi-four-habits-viewer-desktop.png"), full_page=False)
    page.keyboard.press("Escape")
    assert viewer.count() == 0
    assert page.locator("body").get_attribute("class") in (None, "")
    assert resource_button.evaluate("element => document.activeElement === element")

    hepatitis_button = resources.get_by_role(
        "button",
        name="Open Immunotherapy-Induced Hepatitis presentation, 15 slides",
        exact=True,
    )
    assert hepatitis_button.is_visible()
    assert hepatitis_button.get_by_text("Immunotherapy-Induced Hepatitis", exact=True).is_visible()
    assert hepatitis_button.get_by_text("Topic Based Discussion · September 21, 2026.", exact=True).is_visible()
    assert hepatitis_button.locator("img").evaluate(
        "image => image.decode().then(() => image.naturalWidth === 2560 && image.naturalHeight === 1440)"
    )

    hepatitis_button.click()
    viewer = page.get_by_role("dialog", name="Immunotherapy-Induced Hepatitis", exact=True)
    assert viewer.is_visible()
    assert viewer.get_by_text("Slide 1 of 15", exact=True).is_visible()
    assert viewer.get_by_text("Immunotherapy Induced Hepatitis", exact=True).count() == 1
    slide = viewer.locator(".presentation-slide img")
    assert slide.get_attribute("src").endswith(
        "/department-meeting-resources/2026-09/immunotherapy-induced-hepatitis/slide-01.webp"
    )
    assert slide.evaluate(
        "image => image.decode().then(() => image.naturalWidth === 2560 && image.naturalHeight === 1440)"
    )
    page.keyboard.press("ArrowRight")
    viewer.get_by_text("Slide 2 of 15", exact=True).wait_for(state="visible")
    page.keyboard.press("End")
    viewer.get_by_text("Slide 15 of 15", exact=True).wait_for(state="visible")
    assert viewer.get_by_role("button", name="Next slide", exact=True).is_disabled()
    page.screenshot(
        path=OUTPUT / ("dsa-gi-hepatitis-viewer-mobile.png" if mobile else "dsa-gi-hepatitis-viewer-desktop.png"),
        full_page=False,
    )
    page.keyboard.press("Escape")
    assert viewer.count() == 0
    assert hepatitis_button.evaluate("element => document.activeElement === element")


def assert_july_department_meeting_resource(page, mobile=False):
    previous = page.get_by_role("button", name="Previous month", exact=True)
    next_month = page.get_by_role("button", name="Next month", exact=True)

    previous.click()
    assert page.get_by_role("grid", name="August 2026", exact=True).is_visible()
    assert page.locator(".department-resource-card").count() == 0
    assert page.get_by_text("No department meeting resources for this month.", exact=True).is_visible()

    previous.click()
    assert page.get_by_role("grid", name="July 2026", exact=True).is_visible()
    resources = page.locator(".department-resources")
    assert resources.get_by_text("July 2026", exact=True).is_visible()
    assert resources.locator(".department-resource-card").count() == 1
    resource_button = resources.get_by_role("button", name="Open ERBE Settings and Upper EMR presentation, 22 slides", exact=True)
    assert resource_button.is_visible()
    assert resource_button.get_by_text("ERBE Settings and Upper EMR", exact=True).is_visible()
    assert resource_button.get_by_text("Electrosurgical settings and practical upper-GI polypectomy guidance.", exact=True).is_visible()
    cover = resource_button.locator("img")
    assert cover.evaluate("image => image.decode().then(() => image.naturalWidth === 2560 && image.naturalHeight === 1440)")
    resource_button.scroll_into_view_if_needed()
    page.screenshot(path=OUTPUT / ("dsa-gi-erbe-resource-card-mobile.png" if mobile else "dsa-gi-erbe-resource-card-desktop.png"), full_page=False)

    resource_button.click()
    viewer = page.get_by_role("dialog", name="ERBE Settings and Upper EMR", exact=True)
    assert viewer.is_visible()
    assert page.locator("body").get_attribute("class") == "presentation-open"
    viewer.get_by_text("Slide 1 of 22", exact=True).wait_for(state="visible")
    slide_title = viewer.get_by_text("ERBE Settings and Upper EMR Thoughts", exact=True)
    assert slide_title.count() == 1
    assert slide_title.is_hidden() if mobile else slide_title.is_visible()
    slide = viewer.locator(".presentation-slide img")
    assert slide.get_attribute("src").endswith("/department-meeting-resources/2026-07/erbe-settings-and-upper-emr/slide-01.webp")
    assert slide.evaluate("image => image.decode().then(() => image.naturalWidth === 2560 && image.naturalHeight === 1440)")
    assert viewer.get_by_role("progressbar", name="Presentation progress", exact=True).get_attribute("aria-valuenow") == "1"
    assert viewer.get_by_role("button", name="Previous slide", exact=True).is_disabled()

    viewer.get_by_role("button", name="Advance to slide 2", exact=True).click()
    viewer.get_by_text("Slide 2 of 22", exact=True).wait_for(state="visible")
    viewer.locator(".presentation-stage").evaluate(
        """element => {
          const start = new Event('touchstart', { bubbles: true });
          Object.defineProperty(start, 'changedTouches', { value: [{ clientX: 320 }] });
          element.dispatchEvent(start);
          const end = new Event('touchend', { bubbles: true });
          Object.defineProperty(end, 'changedTouches', { value: [{ clientX: 120 }] });
          element.dispatchEvent(end);
        }"""
    )
    viewer.get_by_text("Slide 3 of 22", exact=True).wait_for(state="visible")
    page.keyboard.press("End")
    viewer.get_by_text("Slide 22 of 22", exact=True).wait_for(state="visible")
    assert viewer.get_by_role("button", name="Next slide", exact=True).is_disabled()
    page.keyboard.press("Home")
    viewer.get_by_text("Slide 1 of 22", exact=True).wait_for(state="visible")

    if not mobile:
        viewer.get_by_role("button", name="Enter full screen", exact=True).click()
        viewer.get_by_role("button", name="Exit full screen", exact=True).wait_for(state="visible")
        assert viewer.evaluate("element => document.fullscreenElement === element || element.classList.contains('is-fallback-fullscreen')")
        page.screenshot(path=OUTPUT / "dsa-gi-erbe-viewer-fullscreen-desktop.png", full_page=False)
        viewer.get_by_role("button", name="Exit full screen", exact=True).click()
        viewer.get_by_role("button", name="Enter full screen", exact=True).wait_for(state="visible")
    else:
        viewer_dimensions = viewer.evaluate("element => ({ width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height, viewportWidth: innerWidth, viewportHeight: innerHeight })")
        assert abs(viewer_dimensions["width"] - viewer_dimensions["viewportWidth"]) < 1, viewer_dimensions
        assert abs(viewer_dimensions["height"] - viewer_dimensions["viewportHeight"]) < 1, viewer_dimensions

    page.screenshot(path=OUTPUT / ("dsa-gi-erbe-viewer-mobile.png" if mobile else "dsa-gi-erbe-viewer-desktop.png"), full_page=False)
    page.keyboard.press("Escape")
    assert viewer.count() == 0
    assert page.locator("body").get_attribute("class") in (None, "")
    assert resource_button.evaluate("element => document.activeElement === element")

    previous.click()
    assert page.get_by_role("grid", name="June 2026", exact=True).is_visible()
    assert page.locator(".department-resource-card").count() == 0
    next_month.click()
    assert page.get_by_role("grid", name="July 2026", exact=True).is_visible()
    next_month.click()
    assert page.get_by_role("grid", name="August 2026", exact=True).is_visible()
    assert page.locator(".department-resource-card").count() == 0
    next_month.click()
    assert page.get_by_role("grid", name="September 2026", exact=True).is_visible()
    assert page.get_by_role("button", name="Open The Four Habits presentation, 19 slides", exact=True).is_visible()


def assert_calendar_navigation(page):
    previous = page.get_by_role("button", name="Previous month", exact=True)
    next_month = page.get_by_role("button", name="Next month", exact=True)

    earlier_months = [
        ("August 2026", 3),
        ("July 2026", 1),
        ("June 2026", 2),
        ("May 2026", 1),
        ("April 2026", 1),
        ("March 2026", 0),
        ("February 2026", 0),
        ("January 2026", 0),
    ]
    for month_label, birthday_count in earlier_months:
        previous.click()
        assert page.get_by_role("grid", name=month_label, exact=True).is_visible()
        assert page.locator(".calendar-controls").get_by_text(month_label, exact=True).count() == 1
        assert page.locator(".birthday-marker").count() == birthday_count

        if month_label == "April 2026":
            liz_birthday = page.get_by_label("Happy Birthday, Liz Clark!", exact=True)
            assert liz_birthday.is_visible()
            liz_birthday.focus()
            page.wait_for_timeout(200)
            assert calendar_preview_for(page, liz_birthday).get_by_text("Happy Birthday, Liz Clark!", exact=True).is_visible()
            assert calendar_preview_for(page, liz_birthday).locator("img").evaluate("image => image.complete && image.naturalWidth > 0")
            page.screenshot(path=OUTPUT / "dsa-gi-calendar-april-birthday-desktop.png", full_page=False)

    assert previous.is_disabled()
    assert next_month.is_enabled()
    page.screenshot(path=OUTPUT / "dsa-gi-calendar-january-2026-desktop.png", full_page=False)

    for _ in range(8):
        next_month.click()
    assert page.get_by_role("grid", name="September 2026", exact=True).is_visible()
    assert page.locator(".birthday-marker").count() == 4

    next_month.click()
    assert page.get_by_role("grid", name="October 2026", exact=True).is_visible()
    assert page.locator(".calendar-controls").get_by_text("October 2026", exact=True).count() == 1
    assert page.locator(".calendar-announcements").get_attribute("aria-label") == "Announcements and department meeting resources for October 2026"
    assert page.locator(".announcement-card").count() == 0
    assert page.get_by_text("October meeting updates", exact=True).is_visible()
    assert page.locator(".department-resource-card").count() == 0
    assert page.get_by_role("button", name="Read October 14 Department Meeting Notes", exact=True).is_visible()
    assert page.locator(".calendar-event-marker").count() == 4
    survey_deadline = page.get_by_role(
        "gridcell", name="October 2026 21: 2026 TPMG POS and JAMM Survey", exact=True
    )
    assert survey_deadline.is_visible()
    assert survey_deadline.get_by_text("2026 TPMG POS and JAMM Survey", exact=True).is_visible()
    assert page.locator(".birthday-marker").count() == 4
    assert page.locator(".calendar-social-marker").count() == 1
    happy_hour = page.get_by_label(
        "GI Monthly Happy Hour, Thu · Oct 22, 2026 · 5:30–6:00 PM arrival, Bare Bottle Brewery · Across the street from WCR Kaiser",
        exact=True,
    )
    assert happy_hour.is_visible()
    assert page.get_by_role("gridcell", name="October 2026 22: GI Monthly Happy Hour, Omar Al-Shuwaykh birthday", exact=True).is_visible()
    happy_hour.focus()
    page.wait_for_timeout(200)
    happy_hour_tooltip = calendar_preview_for(page, happy_hour)
    assert happy_hour_tooltip.is_visible()
    assert happy_hour_tooltip.get_by_text("Connect with colleagues", exact=True).is_visible()
    assert happy_hour_tooltip.get_by_text("GI Monthly Happy Hour", exact=True).is_visible()
    assert happy_hour_tooltip.get_by_text("Thu · Oct 22, 2026 · 5:30–6:00 PM arrival", exact=True).is_visible()
    assert happy_hour_tooltip.get_by_text("Bare Bottle Brewery · Across the street from WCR Kaiser", exact=True).is_visible()
    assert happy_hour_tooltip.locator("img").evaluate(
        "image => image.decode().then(() => image.naturalWidth == 1672 && image.naturalHeight == 941)"
    )
    page.screenshot(path=OUTPUT / "dsa-gi-calendar-october-happy-hour-desktop.png", full_page=False)
    happy_hour.click()
    happy_hour_dialog = page.get_by_role("dialog", name="GI Monthly Happy Hour details", exact=True)
    assert happy_hour_dialog.is_visible()
    assert page.locator("body").evaluate("body => body.classList.contains('social-event-dialog-open')")
    assert page.locator(".page-zoom-surface").get_attribute("inert") == ""
    assert happy_hour_dialog.get_by_role("img", name="GI Monthly Happy Hour event infographic", exact=True).evaluate(
        "image => image.decode().then(() => image.naturalWidth == 1672 && image.naturalHeight == 941)"
    )
    page.screenshot(path=OUTPUT / "dsa-gi-calendar-october-happy-hour-dialog-desktop.png", full_page=False)
    happy_hour_dialog.get_by_role("button", name="Close event details", exact=True).click()
    happy_hour_dialog.wait_for(state="detached")
    page.wait_for_timeout(100)
    assert happy_hour.evaluate("element => document.activeElement === element")
    erina_birthday = page.get_by_label("Happy Birthday, Erina Foster!", exact=True)
    assert erina_birthday.is_visible()
    erina_birthday.focus()
    page.wait_for_timeout(200)
    assert calendar_preview_for(page, erina_birthday).get_by_text("Happy Birthday, Erina Foster!", exact=True).is_visible()
    assert calendar_preview_for(page, erina_birthday).locator("img").evaluate("image => image.complete && image.naturalWidth > 0")
    erina_day = page.locator('.calendar-day[aria-label^="October 2026 17:"][aria-label*="Erina Foster birthday"]')
    assert erina_day.count() == 1
    assert erina_day.locator(".birthday-marker").count() == 2
    assert erina_day.get_by_label("Happy Birthday, Anish Patel!", exact=True).is_visible()
    assert page.locator('.calendar-day[aria-label^="October 2026 14:"] .birthday-marker').count() == 0
    page.screenshot(path=OUTPUT / "dsa-gi-calendar-erina-birthday-desktop.png", full_page=False)
    assert previous.is_enabled()
    next_month.click()
    assert page.get_by_role("grid", name="November 2026", exact=True).is_visible()
    assert page.locator(".calendar-controls").get_by_text("November 2026", exact=True).count() == 1
    assert page.locator(".announcement-card").count() == 0
    assert page.locator(".calendar-event-marker").count() == 1
    assert page.locator(".birthday-marker").count() == 4
    roshan_birthday = page.get_by_label("Happy Birthday, Roshan Patel!", exact=True)
    assert roshan_birthday.is_visible()
    roshan_birthday.focus()
    page.wait_for_timeout(200)
    assert calendar_preview_for(page, roshan_birthday).get_by_text("Happy Birthday, Roshan Patel!", exact=True).is_visible()
    assert calendar_preview_for(page, roshan_birthday).locator("img").evaluate("image => image.complete && image.naturalWidth > 0")
    page.screenshot(path=OUTPUT / "dsa-gi-calendar-roshan-birthday-desktop.png", full_page=False)
    next_month.click()
    assert page.get_by_role("grid", name="December 2026", exact=True).is_visible()
    assert page.locator(".calendar-controls").get_by_text("December 2026", exact=True).count() == 1
    assert page.locator(".calendar-event-marker").count() == 0
    assert page.locator(".birthday-marker").count() == 1
    assert page.locator(".meeting-announcements > li").first.get_by_text("E2K launch date change", exact=True).is_visible()
    next_month.click()
    january = page.get_by_role("grid", name="January 2027", exact=True)
    assert january.get_by_role("gridcell", name="January 2027 13: E2K — GI go-live", exact=True).is_visible()
    assert page.locator(".meeting-announcements, .department-resource-card").count() == 0
    assert next_month.is_disabled()
    for _ in range(4):
        previous.click()
    assert page.get_by_role("grid", name="September 2026", exact=True).is_visible()
    assert page.locator(".announcement-card").count() == 2
    assert page.locator(".department-resource-card").count() == 2


def assert_mobile_birthday_dialog(page, name, screenshot_name, dismiss="close"):
    trigger = page.get_by_label(f"Happy Birthday, {name}!", exact=True)
    trigger.click()
    dialog = page.get_by_role("dialog", name=f"Birthday celebration for {name}", exact=True)
    assert dialog.is_visible()
    assert dialog.locator(".birthday-dialog-copy strong").inner_text() == f"Happy Birthday,\n{name}!"
    portrait = dialog.locator(".birthday-dialog-portrait > img")
    assert portrait.evaluate("image => image.decode().then(() => image.naturalWidth > 0)")
    assert page.locator("body").evaluate("body => body.classList.contains('birthday-dialog-open')")
    assert page.locator(".page-zoom-surface").get_attribute("inert") == ""
    page.wait_for_timeout(250)
    dialog_box = dialog.bounding_box()
    assert dialog_box["x"] >= 10
    assert dialog_box["x"] + dialog_box["width"] <= page.viewport_size["width"] - 10
    assert dialog_box["y"] >= 0
    assert dialog_box["y"] + dialog_box["height"] <= page.viewport_size["height"] - 10, (dialog_box, page.viewport_size)
    page.screenshot(path=OUTPUT / screenshot_name, full_page=False)

    if dismiss == "escape":
        page.keyboard.press("Escape")
    elif dismiss == "backdrop":
        page.locator(".birthday-dialog-backdrop").click(position={"x": 4, "y": 4})
    else:
        dialog.get_by_role("button", name="Close birthday card", exact=True).click()

    dialog.wait_for(state="detached")
    page.wait_for_timeout(100)
    assert not page.locator("body").evaluate("body => body.classList.contains('birthday-dialog-open')")
    assert page.locator(".page-zoom-surface").get_attribute("inert") is None
    assert trigger.evaluate("element => document.activeElement === element")
    return trigger


def assert_first_clinical_days(page):
    previous = page.get_by_role("button", name="Previous month", exact=True)
    next_month = page.get_by_role("button", name="Next month", exact=True)
    previous.click()
    for label, day, month, image_name, direction in [
        ("Omar Al-Shuwaykh", 31, "August", "omar-first-clinical-day-2026-08-31.jpg", 1),
        ("Aysha Aslam", 5, "October", "aysha-first-clinical-day-2026-10-05.jpg", -1),
    ]:
        cell = page.get_by_role("gridcell", name=re.compile(rf"^{month} 2026 {day}: {re.escape(label)} — first clinical day"))
        trigger = cell.locator(".calendar-clinical-marker")
        assert trigger.locator(".clinical-day-star-icon").count() == 1
        if page.viewport_size["width"] > 680:
            trigger.scroll_into_view_if_needed()
            trigger.hover()
            assert_preview_in_viewport(page, trigger)
        if month == "August":
            star_box = trigger.bounding_box()
            birthday_box = cell.locator(".birthday-marker").bounding_box()
            assert birthday_box["y"] + birthday_box["height"] <= star_box["y"]
        trigger.click()
        dialog = page.get_by_role("dialog", name=f"{label} — first clinical day details", exact=True)
        assert dialog.is_visible()
        art = dialog.locator(".clinical-day-art")
        assert art.get_attribute("src").endswith(image_name)
        assert art.evaluate("image => image.decode().then(() => image.naturalWidth === 2752 && image.naturalHeight === 1536)")
        assert dialog.locator("time").get_attribute("datetime") == ("2026-08-31" if month == "August" else "2026-10-05")
        page.screenshot(path=OUTPUT / f"clinical-day-{month.lower()}-{page.viewport_size['width']}.png")
        dialog.get_by_role("button", name="Close event details", exact=True).click()
        dialog.wait_for(state="detached")
        page.wait_for_function("element => document.activeElement === element", arg=trigger.element_handle())
        assert trigger.evaluate("element => document.activeElement === element")
        if direction == 1:
            next_month.click()
            next_month.click()
        else:
            previous.click()
    assert page.get_by_role("grid", name="September 2026", exact=True).is_visible()


def assert_earlier_calendar_mobile(page):
    previous = page.get_by_role("button", name="Previous month", exact=True)
    next_month = page.get_by_role("button", name="Next month", exact=True)
    previous.click()
    assert page.get_by_role("grid", name="August 2026", exact=True).is_visible()
    assert page.locator(".birthday-marker").count() == 3
    assert_mobile_birthday_dialog(page, "Mariel Bailey", "dsa-gi-calendar-august-birthdays-mobile.png")
    page.locator(".year-calendar").focus()

    for _ in range(7):
        previous.click()
    assert page.get_by_role("grid", name="January 2026", exact=True).is_visible()
    assert page.locator(".birthday-marker").count() == 0
    assert previous.is_disabled()
    page.screenshot(path=OUTPUT / "dsa-gi-calendar-january-2026-mobile.png", full_page=False)

    for _ in range(8):
        next_month.click()
    assert page.get_by_role("grid", name="September 2026", exact=True).is_visible()
    next_month.click()
    assert page.get_by_role("grid", name="October 2026", exact=True).is_visible()
    happy_hour = page.get_by_label(
        "GI Monthly Happy Hour, Thu · Oct 22, 2026 · 5:30–6:00 PM arrival, Bare Bottle Brewery · Across the street from WCR Kaiser",
        exact=True,
    )
    happy_hour.click()
    happy_hour_dialog = page.get_by_role("dialog", name="GI Monthly Happy Hour details", exact=True)
    assert happy_hour_dialog.is_visible()
    assert page.locator("body").evaluate("body => body.classList.contains('social-event-dialog-open')")
    assert page.locator(".page-zoom-surface").get_attribute("inert") == ""
    assert happy_hour_dialog.get_by_text("Connect with colleagues", exact=True).is_visible()
    assert happy_hour_dialog.get_by_text("GI Monthly Happy Hour", exact=True).is_visible()
    assert happy_hour_dialog.get_by_text("Thu · Oct 22, 2026 · 5:30–6:00 PM arrival", exact=True).is_visible()
    assert happy_hour_dialog.get_by_text("Bare Bottle Brewery · Across the street from WCR Kaiser", exact=True).is_visible()
    assert happy_hour_dialog.get_by_role("img", name="GI Monthly Happy Hour event infographic", exact=True).evaluate(
        "image => image.decode().then(() => image.naturalWidth == 1672 && image.naturalHeight == 941)"
    )
    page.wait_for_timeout(250)
    dialog_box = happy_hour_dialog.bounding_box()
    assert dialog_box["x"] >= 10
    assert dialog_box["x"] + dialog_box["width"] <= page.viewport_size["width"] - 10
    assert dialog_box["y"] >= 0
    assert dialog_box["y"] + dialog_box["height"] <= page.viewport_size["height"] - 10
    page.screenshot(path=OUTPUT / "dsa-gi-calendar-october-happy-hour-mobile.png", full_page=False)
    happy_hour_dialog.get_by_role("button", name="Close event details", exact=True).click()
    happy_hour_dialog.wait_for(state="detached")
    page.wait_for_timeout(100)
    assert not page.locator("body").evaluate("body => body.classList.contains('social-event-dialog-open')")
    assert page.locator(".page-zoom-surface").get_attribute("inert") is None
    assert happy_hour.evaluate("element => document.activeElement === element")
    previous.click()
    assert page.get_by_role("grid", name="September 2026", exact=True).is_visible()


def assert_sedation_reference(page):
    assert page.locator("input, select, textarea").count() == 0
    assert page.locator(".criteria-card").count() == 6
    assert page.get_by_role("heading", name="Sedation criteria, at a glance.", exact=True).is_visible()
    review_date = page.get_by_text("next review date February 2027", exact=True)
    assert review_date.is_visible()
    assert review_date.evaluate("element => getComputedStyle(element).color") == "rgb(0, 0, 0)"
    assert abs(review_date.bounding_box()["x"] + review_date.bounding_box()["width"] - page.locator(".reference-heading").bounding_box()["x"] - page.locator(".reference-heading").bounding_box()["width"]) < 2
    for heading in CARD_HEADINGS:
        assert page.get_by_role("heading", name=heading, exact=True).is_visible()
    assert page.get_by_role("heading", name="Medication holds", exact=True).count() == 0
    assert page.get_by_text("POM guidance", exact=True).count() == 0
    assert page.get_by_text("One-page clinical reference.", exact=False).count() == 0
    assert page.get_by_text("Boundary:", exact=True).count() == 0
    assert page.get_by_text("Peritoneal-dialysis cases must be booked at Antioch only—not Walnut Creek.", exact=False).is_visible()
    assert page.get_by_role("button", name="HC booking and potassium instructions", exact=True).is_visible()


def assert_coverage_reference(page):
    assert page.get_by_role("heading", name="DSA GI MA-MD Podlets", exact=True).is_visible()
    assert page.get_by_text("2026 assignments", exact=False).is_visible()
    assert page.locator(".site-podlets").count() == 2
    assert page.locator(".pod-card").count() == 6
    assert page.locator(".pod-schedule").count() == 0
    assert page.locator(".ma-chip").count() == 11
    assert page.locator(".ma-assignment > small").count() == 0
    assert page.get_by_text("Pod 04", exact=True).count() == 0
    assert page.locator(".site-stack .provider-avatar img").count() == 24
    assert page.locator(".site-stack .provider-initials").count() == 1
    aysha = page.locator(".provider-row", has_text="Aysha Aslam")
    aysha_portrait = aysha.locator(".provider-avatar img")
    assert aysha_portrait.get_attribute("src").endswith("/portraits/aysha-aslam.jpg")
    assert aysha_portrait.evaluate("image => image.decode().then(() => image.naturalWidth > 0 && image.naturalHeight > 0)")
    assert page.locator(".provider-panel").get_by_text("Tom Haddad", exact=True).count() == 0
    assert not aysha.locator(".transition-target").count()
    for provider in PROVIDERS:
        assert page.locator(".provider-panel").get_by_text(provider, exact=True).first.is_visible()
    assert page.get_by_text("Anarosa Mejia", exact=False).is_visible()
    assert page.get_by_text("Robbie Molden", exact=False).is_visible()
    assert page.get_by_text("Megan Palsa", exact=False).is_visible()
    wcr_pod_three = page.locator(".site-wcr .pod-card").filter(has_text="Pod 03")
    assert wcr_pod_three.locator(".ma-roster").get_by_text("Martha", exact=True).is_visible()
    assert page.get_by_text("Natalie", exact=True).count() == 0
    assert page.evaluate("Array.from(document.images).every((image) => image.complete && image.naturalWidth > 0)")


def assert_inbasket_coverage(page, mobile=False):
    trigger = page.get_by_role("button", name="In Basket Podlet Coverage", exact=True)
    assert trigger.is_visible()
    if mobile:
        trigger.tap()
    else:
        trigger.hover()
    panel = page.get_by_role("dialog", name="In Basket Podlet Coverage", exact=True)
    assert panel.is_visible()
    page.wait_for_timeout(250)
    expected_groups = [
        ["Suk Seo", "Liz Clark", "Arun Suryaprasad"],
        ["Dan Chung", "Erina Foster"],
        ["Ed Ouyang", "Sanjay Garuda"],
        ["Courtney Gonzales", "Maureen Morgan", "Kirsten Regalia"],
        ["Patrick McKenzie", "Ahilan Arulanandan", "Mariel Bailey"],
        ["Sammy Tesfay", "Simon Chan"],
        ["Roshan Patel", "Steve Cheng", "Jagrati Mathur"],
        ["Kay Ozeki", "Ying Wang", "Anish Patel"],
        ["Omar Al-Shuwaykh", "Aysha Aslam"],
        ["Sabrina Han", "Robbie Molden", "Megan Palsa"],
    ]
    groups = panel.locator(".inbasket-group")
    assert groups.count() == 10
    assert panel.get_by_text("Tom Haddad", exact=True).count() == 0
    actual_groups = groups.evaluate_all(
        "groups => groups.map(group => Array.from(group.querySelectorAll('.inbasket-person strong')).map(name => name.textContent))"
    )
    assert actual_groups == expected_groups
    assert groups.locator("header").count() == 1
    assert groups.locator("header").text_content() == "Physician assistants"
    assert not re.search(r"Group\s+\d+", panel.inner_text())
    assert panel.locator(".inbasket-person").count() == 26
    assert panel.locator(".provider-avatar img").count() == 23
    assert panel.locator(".provider-initials").count() == 3
    pair = groups.filter(has=page.get_by_text("Omar Al-Shuwaykh", exact=True))
    assert pair.locator(".inbasket-person strong").all_text_contents() == ["Omar Al-Shuwaykh", "Aysha Aslam"]
    for filename in ["omar-al-shuwaykh.webp", "aysha-aslam.jpg"]:
        assert pair.locator(f'img[src$="/{filename}"]').count() == 1
    assert panel.locator(".inbasket-empty").count() == 0
    first_box, second_box = groups.nth(0).bounding_box(), groups.nth(1).bounding_box()
    assert second_box["x"] >= first_box["x"] + first_box["width"]
    assert panel.locator(".inbasket-groups").evaluate("element => getComputedStyle(element).gridTemplateColumns.split(' ').length") == (2 if mobile else 3)
    assert groups.evaluate_all("groups => groups.every(group => getComputedStyle(group).borderStyle === 'solid' && parseFloat(getComputedStyle(group).borderWidth) > 0)")
    assert panel.locator("img").evaluate_all("images => Promise.all(images.map(image => image.decode())).then(() => images.every(image => image.naturalWidth > 0))")
    panel_box = panel.bounding_box()
    assert panel_box["x"] >= 0
    assert panel_box["x"] + panel_box["width"] <= page.viewport_size["width"] + 2
    assert panel_box["y"] >= 0
    assert panel_box["y"] + panel_box["height"] <= page.viewport_size["height"] + 2
    if page.viewport_size["height"] >= 700:
        assert panel.evaluate("element => element.scrollHeight <= element.clientHeight + 1"), "Coverage requires scrolling on a tall viewport"
    else:
        panel.locator(".inbasket-person").last.scroll_into_view_if_needed()
        last_box = panel.locator(".inbasket-person").last.bounding_box()
        assert last_box["y"] + last_box["height"] <= panel_box["y"] + panel_box["height"] + 1
    assert panel.locator(".inbasket-person strong").evaluate_all("names => names.every(name => { const box = name.getBoundingClientRect(); const panel = name.closest('.inbasket-panel').getBoundingClientRect(); return name.scrollWidth <= name.clientWidth + 1 && box.height <= name.closest('.inbasket-person').getBoundingClientRect().height && box.left >= panel.left && box.right <= panel.right; })"), "A full clinician name is clipped"
    close_box = panel.get_by_role("button", name="Close in-basket podlet coverage", exact=True).bounding_box()
    assert close_box["width"] >= 44 and close_box["height"] >= 44
    return trigger, panel


def assert_inbasket_dismissal(page, trigger, panel, mobile=False):
    def assert_closed():
        # Wait past the animation frame that restores focus: a momentary detach
        # alone misses the original close-then-reopen bug.
        page.wait_for_timeout(350)
        assert panel.count() == 0
        assert page.locator(".inbasket-backdrop").count() == 0
        assert trigger.get_attribute("aria-expanded") == "false"
        assert trigger.evaluate("element => document.activeElement === element")

    def open_pinned():
        if mobile:
            trigger.tap()
        else:
            trigger.click()
        panel.wait_for(state="visible")
        assert panel.get_attribute("aria-modal") == "true"
        page.wait_for_timeout(250)

    # Close the initial desktop hover preview / mobile tap-open sheet.
    panel.get_by_role("button", name="Close in-basket podlet coverage", exact=True).click()
    assert_closed()

    # Hover and keyboard focus remain usable after dismissal.
    if not mobile:
        page.get_by_role("heading", name="DSA GI MA-MD Podlets", exact=True).hover()
        trigger.hover()
        panel.wait_for(state="visible")
        panel.get_by_role("button", name="Close in-basket podlet coverage", exact=True).click()
        assert_closed()
        page.get_by_role("tab", name="Podlets", exact=False).focus()
        trigger.focus()
        panel.wait_for(state="visible")
        page.keyboard.press("Escape")
        assert_closed()

    open_pinned()
    panel.get_by_role("button", name="Close in-basket podlet coverage", exact=True).click()
    assert_closed()
    open_pinned()
    page.keyboard.press("Escape")
    assert_closed()
    open_pinned()
    page.locator(".inbasket-backdrop").click(position={"x": 5, "y": 5})
    assert_closed()
    trigger.press("Enter")
    panel.wait_for(state="visible")
    assert panel.get_attribute("aria-modal") == "true"
    page.wait_for_timeout(250)
    panel.get_by_role("button", name="Close in-basket podlet coverage", exact=True).click()
    assert_closed()


def assert_orientation_reference(page):
    assert page.get_by_role("heading", name="New Physician Orientation Materials", exact=True).count() == 1
    assert page.get_by_text("Your field guide to the first 90 days.", exact=True).count() == 0
    assert page.locator(".orientation-heading, .orientation-notice").count() == 0
    assert page.locator(".orientation-subtab").count() == 12
    assert page.locator(".orientation-subtab[aria-selected='true']").count() == 1
    assert page.locator(".orientation-card").count() == 1
    assert page.locator("details.orientation-card").count() == 0
    assert page.locator(".orientation-content img").count() == 0
    schedule_accordions = page.locator(".orientation-content > details.orientation-topic-group")
    assert schedule_accordions.count() == 3
    assert schedule_accordions.evaluate_all("elements => elements.every((element) => !element.open)")
    call_schedule = page.locator(".topic-schedule-call")
    assert call_schedule.get_by_role("heading", name="Call Schedule", exact=True).is_visible()
    call_schedule.locator("summary").press("Enter")
    assert call_schedule.get_by_text("Weekday call Mon 8:30 AM - Fri 5:30 PM", exact=True).is_visible()
    assert page.get_by_text("WCR Door Codes: 6210", exact=True).count() == 0
    assert float(page.locator(".orientation-content").evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 14
    assert call_schedule.locator(".orientation-list-grid > li").count() >= 6
    assert page.locator(".orientation-content li > p").count() == 0
    first_subtab = page.locator(".orientation-subtab").first
    assert float(first_subtab.locator("strong").evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 14
    assert float(first_subtab.locator("small").evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 10
    assert float(first_subtab.locator("span").evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 10
    assert float(first_subtab.evaluate("element => getComputedStyle(element).minHeight.replace('px', '')")) >= 78
    first_list_line = page.locator(".orientation-content li > .orientation-list-line").first
    assert first_list_line.evaluate("element => getComputedStyle(element).display") == "inline"
    assert first_list_line.evaluate("element => getComputedStyle(element).marginTop") == "0px"
    assert first_list_line.evaluate("element => getComputedStyle(element).marginBottom") == "0px"


def assert_choosing_wisely(page):
    choosing_wisely_tab = page.get_by_role("tab", name="Choosing Wisely CRC surveillance graduation", exact=False)
    choosing_wisely_tab.click()
    assert choosing_wisely_tab.get_attribute("aria-selected") == "true"
    panel = page.get_by_role("tabpanel", name="Choosing Wisely CRC surveillance graduation", exact=False)
    infographic_button = panel.get_by_role("button", name="Expand Choosing Wisely graduation infographic", exact=True)
    assert infographic_button.is_visible()
    assert infographic_button.locator("img").get_attribute("src").endswith("/choosing-wisely-graduation-jan-sep-2026.webp")
    assert infographic_button.locator("img").evaluate("image => image.decode().then(() => image.naturalWidth == 5504 && image.naturalHeight == 3072)")
    infographic_button.click()
    infographic_dialog = page.get_by_role("dialog", name="Choosing Wisely · Graduation from Surveillance Colonoscopy · January–September 2026", exact=True)
    assert infographic_dialog.is_visible()
    assert "281 patients" in infographic_dialog.locator("img").get_attribute("alt")
    assert "56 procedure units" in infographic_dialog.locator("img").get_attribute("alt")
    assert infographic_dialog.locator("img").evaluate("image => image.decode().then(() => image.naturalWidth == 5504 && image.naturalHeight == 3072)")
    assert page.get_by_role("button", name="Close Choosing Wisely infographic", exact=True).is_visible()
    page.keyboard.press("Escape")
    assert infographic_dialog.count() == 0
    infographic_button.click()
    page.locator(".cw-infographic-backdrop").click(position={"x": 5, "y": 5})
    assert infographic_dialog.count() == 0
    assert panel.locator(".orientation-cw-topic, .choosing-wisely-accordion-guide").count() == 0
    assert panel.locator(".choosing-wisely-guide").is_visible()
    assert panel.locator(".cw-overview").is_visible()
    assert panel.locator(".cw-smartphrase-panel").is_visible()
    assert panel.get_by_role("heading", name="GI Choosing Wisely TPIP Consensus Recommendations and Implementation", exact=True).is_visible()
    assert panel.locator(".cw-smartphrase-code").count() == 4
    assert panel.locator(".cw-age").all_text_contents() == ["76–79", "76–79", "≥ 80"]
    for smartphrase in ["DSAGIGRADNOTE", "DSAGIGRADLETTER", "DSAGIGRADMA", "DSAGIGRADDC"]:
        phrase = panel.get_by_text(smartphrase, exact=True)
        assert phrase.is_visible()
        assert int(phrase.evaluate("element => getComputedStyle(element).fontWeight")) >= 700
    assert panel.get_by_text("Continue routine screening and surveillance colonoscopies in patients aged 70-75", exact=True).is_visible()
    assert panel.get_by_text("Discontinue surveillance and screening colonoscopies for all patients age ≥ 80", exact=True).is_visible()
    assert panel.get_by_text("Based on a careful review of this patient's age, medical history, and prior colon cancer screening, no further colon cancer screening indicated (PROMPT updated).", exact=True).is_visible()
    assert panel.get_by_role("heading", name="Graduation Smartphrase for Patient Discharge Instructions", exact=True).is_visible()
    assert panel.get_by_role("heading", name="Graduation Smartphrase for Procedural Note", exact=True).is_visible()
    assert panel.get_by_role("heading", name="PROMPT Outreach Discontinuation Letter", exact=True).is_visible()
    assert panel.get_by_text("No further colon cancer screening indicated due to age. Can consider surveillance colonoscopy in *** years depending on patient preferences, health status and discussion with PCP at that time.", exact=True).is_visible()
    assert panel.get_by_text("Dear @Fname@ @Lname@,", exact=True).is_visible()
    assert panel.get_by_role("link", name="UCSF ePrognosis colorectal cancer screening tool", exact=True).get_attribute("href") == "https://eprognosis.ucsf.edu/cancer/partials/colorectal-cancer.php"
    for omitted_line in ["AFM email", "Smartphrase sharing", "Communication with PA", "CW-PROMPT list"]:
        assert panel.get_by_text(omitted_line, exact=False).count() == 0


def assert_all_orientation_sections_are_clean(page):
    expected_accordion_counts = [3, 3, 3, 5, 3, 4, 5, 0, 1, 1, 2, 5]
    for index in range(page.locator(".orientation-subtab").count()):
        page.locator(".orientation-subtab").nth(index).click()
        accordions = page.locator(".orientation-content details.orientation-site-group")
        assert accordions.count() == expected_accordion_counts[index]
        assert accordions.evaluate_all("elements => elements.every((element) => !element.open)")
        assert_section_foldout_toggle(page)
        if accordions.count():
            accordions.first.locator("summary").press("Enter")
            assert accordions.first.get_attribute("open") == ""
        else:
            assert page.locator(".choosing-wisely-guide").is_visible()
        assert page.locator(".orientation-content li > p").count() == 0
        assert page.locator(".orientation-content li:not(.skills-day-chapter):not(.outside-referral-contact)").evaluate_all(
            "elements => elements.every((element) => element.firstElementChild?.classList.contains('orientation-list-line'))"
        )
        assert page.locator(".orientation-content li > .orientation-list-line").evaluate_all(
            "elements => elements.every((element) => getComputedStyle(element).display === 'inline' && getComputedStyle(element).marginTop === '0px' && getComputedStyle(element).marginBottom === '0px')"
        )
        assert page.locator(".orientation-content p, .orientation-content .orientation-list-line").evaluate_all(
            """elements => elements.every((paragraph) => {
              if (!/^\\s*[^:\\n]{1,90}:(?=\\s|$)/.test(paragraph.textContent)) return true;
              const first = Array.from(paragraph.childNodes).find((node) => node.textContent.trim());
              return first?.nodeType === Node.ELEMENT_NODE && ['STRONG', 'B'].includes(first.tagName);
            })"""
        )


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)

    desktop = browser.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    desktop_errors = capture_console_errors(desktop)
    desktop.goto(BASE_URL)
    desktop.wait_for_load_state("networkidle")
    assert_change_log(desktop, BASE_URL, OUTPUT / "dsa-gi-change-log-desktop.png")
    assert_tabs(desktop)
    assert_global_zoom(desktop)
    assert_home(desktop)
    assert_first_clinical_days(desktop)
    assert_department_meeting_resource(desktop)
    assert_july_department_meeting_resource(desktop)
    assert_calendar_navigation(desktop)
    assert desktop.get_by_role("tab", name="Calendar", exact=True).get_attribute("aria-selected") == "true"
    desktop.evaluate("document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0)")
    desktop.wait_for_timeout(100)
    desktop.screenshot(path=OUTPUT / "dsa-gi-home-countdowns-desktop.png", full_page=False)
    desktop.locator(".year-calendar").scroll_into_view_if_needed()
    calendar_box = desktop.locator(".calendar-main").bounding_box()
    announcements_box = desktop.locator(".calendar-announcements").bounding_box()
    assert announcements_box["x"] > calendar_box["x"] + calendar_box["width"]
    desktop.screenshot(path=OUTPUT / "dsa-gi-calendar-announcements-desktop.png", full_page=False)
    steve_birthday = desktop.get_by_label("Happy Birthday, Steve Cheng!", exact=True)
    steve_birthday.hover()
    desktop.wait_for_timeout(200)
    birthday_tooltip = calendar_preview_for(desktop, steve_birthday)
    assert birthday_tooltip.is_visible()
    assert birthday_tooltip.get_by_text("Happy Birthday, Steve Cheng!", exact=True).is_visible()
    assert birthday_tooltip.locator("img").evaluate("image => image.complete && image.naturalWidth > 0")
    desktop.screenshot(path=OUTPUT / "dsa-gi-calendar-birthday-desktop.png", full_page=False)
    steve_birthday.click()
    desktop_birthday_dialog = desktop.get_by_role("dialog", name="Birthday celebration for Steve Cheng", exact=True)
    assert desktop_birthday_dialog.is_visible()
    assert desktop.locator(".page-zoom-surface").get_attribute("inert") == ""
    desktop_birthday_dialog.get_by_role("button", name="Close birthday card", exact=True).click()
    desktop_birthday_dialog.wait_for(state="detached")
    desktop.wait_for_timeout(100)
    assert steve_birthday.evaluate("element => document.activeElement === element")
    desktop.locator(".year-calendar").focus()
    farewell = desktop.get_by_label("Tom's Farewell Happy Hour, Thu · Sep 10, 2026, Barebottle Brewing Co. · Walnut Creek Taproom & Kitchen", exact=True)
    farewell.evaluate("element => element.scrollIntoView({ block: 'center' })")
    farewell.hover()
    desktop.wait_for_timeout(200)
    farewell_tooltip = calendar_preview_for(desktop, farewell)
    assert farewell_tooltip.is_visible()
    assert desktop.locator(".calendar-main").evaluate("element => getComputedStyle(element).overflow") == "visible"
    assert_preview_in_viewport(desktop, farewell)
    assert farewell_tooltip.get_by_text("Tom's Farewell Happy Hour", exact=True).is_visible()
    assert farewell_tooltip.get_by_text("Barebottle Brewing Co. · Walnut Creek Taproom & Kitchen", exact=True).is_visible()
    assert farewell_tooltip.locator("img").evaluate("image => image.decode().then(() => image.naturalWidth == 1672 && image.naturalHeight == 941)")
    desktop.screenshot(path=OUTPUT / "dsa-gi-calendar-tom-farewell-desktop.png", full_page=False)
    desktop.locator(".year-calendar").focus()
    tom_event = desktop.locator(".calendar-event-marker").first
    assert float(tom_event.evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 12
    tom_event.focus()
    desktop.wait_for_timeout(200)
    assert calendar_preview_for(desktop, tom_event).is_visible()
    assert float(calendar_preview_for(desktop, tom_event).locator("strong").evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 13
    desktop.screenshot(path=OUTPUT / "dsa-gi-calendar-desktop.png", full_page=False)
    desktop.locator(".year-calendar").focus()

    desktop.get_by_role("tab", name="Procedure Sedation Criteria", exact=False).click()
    assert_sedation_reference(desktop)
    assert_sedation_clarifications(desktop)
    assert_medication_holds(desktop, OUTPUT)
    assert desktop.get_by_role("tab", name="Procedure Sedation Criteria", exact=False).get_attribute("aria-selected") == "true"
    desktop.wait_for_timeout(850)
    desktop.evaluate("window.scrollTo(0, 0)")
    desktop.screenshot(path=OUTPUT / "dsa-gi-folder-tabs-sedation-desktop.png", full_page=True)

    desktop.get_by_role("tab", name="Podlets", exact=False).click()
    desktop.wait_for_timeout(700)
    assert_coverage_reference(desktop)
    assert desktop.get_by_role("tab", name="Podlets", exact=False).get_attribute("aria-selected") == "true"
    inbasket_trigger, inbasket_panel = assert_inbasket_coverage(desktop)
    desktop.screenshot(path=OUTPUT / "dsa-gi-inbasket-coverage-desktop.png", full_page=False)
    assert_inbasket_dismissal(desktop, inbasket_trigger, inbasket_panel)
    george = desktop.locator(".site-drv .pod-card").nth(0).locator(".ma-chip", has_text="George")
    george.hover()
    assert george.get_by_role("tooltip").is_visible()
    assert "Float" in george.get_by_role("tooltip").inner_text()
    assert "Mon PM" in george.get_by_role("tooltip").inner_text()
    desktop.wait_for_timeout(200)
    desktop.screenshot(path=OUTPUT / "dsa-gi-ma-coverage-tooltip.png", full_page=False)
    desktop.get_by_role("heading", name="DSA GI MA-MD Podlets", exact=True).hover()

    marissa = desktop.locator(".site-wcr .pod-card").nth(1).locator(".ma-chip", has_text="Marissa")
    marissa.focus()
    assert marissa.get_by_role("tooltip").is_visible()
    assert "Coverage" in marissa.get_by_role("tooltip").inner_text()
    assert desktop.evaluate("document.body.scrollHeight") < 1700
    desktop.get_by_role("heading", name="DSA GI MA-MD Podlets", exact=True).focus()
    desktop.screenshot(path=OUTPUT / "dsa-gi-folder-tabs-podlets-desktop.png", full_page=True)

    desktop.get_by_role("tab", name="Field Guide", exact=False).click()
    desktop.wait_for_timeout(300)
    assert_orientation_reference(desktop)
    assert_outside_kp_referrals(desktop)
    desktop.locator(".topic-services-outside").scroll_into_view_if_needed()
    desktop.screenshot(path=OUTPUT / "dsa-gi-outside-kp-referrals-desktop.png", full_page=False)
    assert_choosing_wisely(desktop)
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-choosing-wisely-thumbnail.png", full_page=False)
    desktop.get_by_role("button", name="Expand Choosing Wisely graduation infographic", exact=True).click()
    desktop.wait_for_timeout(250)
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-choosing-wisely-infographic.png", full_page=False)
    desktop.get_by_role("button", name="Close Choosing Wisely infographic", exact=True).click()
    desktop.locator(".cw-smartphrase-panel").scroll_into_view_if_needed()
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-choosing-wisely.png", full_page=False)
    assert_all_orientation_sections_are_clean(desktop)
    assert desktop.get_by_role("tab", name="Field Guide", exact=False).get_attribute("aria-selected") == "true"
    desktop.wait_for_timeout(350)
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-desktop.png", full_page=False)

    communication_tab = desktop.get_by_role("tab", name="Communication Approved channels", exact=False)
    communication_tab.click()
    communication_content = desktop.locator("#orientation-communication-panel .orientation-content")
    communication_accordions = communication_content.locator(":scope > details")
    assert communication_accordions.count() == 3
    assert communication_accordions.evaluate_all("elements => elements.every((element) => !element.open)")
    assert communication_content.locator(":scope > :not(details)").count() == 0

    email_directory = desktop.locator(".orientation-email-directory")
    assert email_directory.get_by_role("heading", name="Email Directory", exact=True).is_visible()
    email_directory.locator("summary").press("Enter")
    source_html = (Path(__file__).parents[1] / "src" / "orientation-source.html").read_text()
    source_emails = set(re.findall(r'href="mailto:([^\"]+)"', source_html, flags=re.IGNORECASE))
    rendered_emails = set(email_directory.locator('a[href^="mailto:"]').all_text_contents())
    assert source_emails == rendered_emails == {"dsagimdtimeoffrequests@kp.org", "dsagimds@kp.org"}
    assert email_directory.locator("tbody tr").count() == len(source_emails)
    assert email_directory.get_by_text("Physician schedule & time-off requests", exact=True).is_visible()
    assert email_directory.get_by_text("Centralized requests outside the annual vacation draft", exact=True).is_visible()
    assert email_directory.get_by_text("DSA GI MDs group email", exact=True).is_visible()
    assert email_directory.get_by_text("Put (PHI) in the subject line", exact=False).is_visible()
    desktop.context.grant_permissions(["clipboard-read", "clipboard-write"], origin=BASE_URL)
    copy_schedule_email = email_directory.get_by_role("button", name="Copy dsagimdtimeoffrequests@kp.org to clipboard", exact=True)
    copy_schedule_email.click()
    desktop.wait_for_timeout(120)
    assert copy_schedule_email.inner_text().strip() == "Copied"
    assert desktop.evaluate("navigator.clipboard.readText()") == "dsagimdtimeoffrequests@kp.org"

    secure_channels = desktop.locator(".orientation-secure-channels")
    secure_channels.locator("summary").press("Enter")
    assert secure_channels.get_by_text("Microsoft Teams: HIPAA compliant", exact=True).is_visible()
    assert secure_channels.get_by_text("KP iPhone", exact=True).is_visible()
    assert secure_channels.get_by_text("Health Connect Chart Chat", exact=True).is_visible()
    assert secure_channels.get_by_text("Outlook:", exact=False).count() == 0

    pool_party = desktop.locator(".orientation-pool-party")
    assert pool_party.count() == 1
    assert pool_party.get_by_role("heading", name="Pool Party", exact=True).is_visible()
    assert pool_party.get_attribute("open") is None
    pool_party.locator("summary").press("Enter")
    pool_rows = [
        ("P WCR GI APPT", "Urgent procedure scheduling requests"),
        ("P WCR GI MA", "Walnut Creek MA inbox"),
        ("P DRV GI MA", "Deer Valley MA inbox"),
        ("P WCR GI ADV", "Walnut Creek GI Advice RN"),
        ("P NCAL IBD PHARM", "Regional IBD pharmacy referrals"),
        ("P NCAL PHARMMASLD", "MASH pharmacotherapy referrals"),
        ("P NCAL REG THERAPY PLAN", "Biologic infusion-order renewals"),
        ("P WCR INF RN", "Walnut Creek infusion RN inbox"),
        ("P DRV ONC RN", "Deer Valley infusion/oncology RN inbox"),
        ("P DUB INF RN", "Dublin infusion RN inbox"),
    ]
    assert pool_party.locator("tbody tr").count() == 10
    assert pool_party.get_by_role("button").count() == len(pool_rows)
    for pool, purpose in pool_rows:
        row = pool_party.locator("tr", has_text=pool)
        assert row.get_by_text(pool, exact=True).is_visible()
        assert purpose in row.locator("td").nth(1).inner_text()
        assert row.get_by_role("button", name=f"Copy {pool} to clipboard", exact=True).is_visible()
    copy_pool = pool_party.get_by_role("button", name="Copy P WCR GI APPT to clipboard", exact=True)
    copy_pool.click()
    desktop.wait_for_timeout(120)
    assert copy_pool.inner_text().strip() == "Copied"
    assert desktop.evaluate("navigator.clipboard.readText()") == "P WCR GI APPT"
    assert pool_party.locator(".pool-reference-only").count() == 3
    assert pool_party.get_by_text("routine infusion requests no longer need to be routed to them", exact=False).is_visible()
    email_directory.scroll_into_view_if_needed()
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-communications-desktop.png", full_page=True)

    people_tab = desktop.get_by_role("tab", name="People Management staff and PAs", exact=False)
    people_tab.click()
    assert desktop.locator(".orientation-card-sensitive").count() == 1
    assert desktop.locator(".orientation-group-grid").count() == 1
    assert desktop.locator("details.orientation-site-group").count() == 3
    assert desktop.get_by_role("heading", name="Walnut Creek", exact=True).is_visible()
    assert desktop.get_by_role("heading", name="Deer Valley", exact=True).is_visible()
    assert desktop.get_by_role("heading", name="Departmentwide & regional", exact=True).is_visible()
    assert desktop.get_by_role("heading", name="Skills Day", exact=True).count() == 0
    assert desktop.locator(".orientation-skills-day").count() == 0
    assert desktop.locator("details.orientation-site-group[open]").count() == 0
    wcr_group = desktop.locator(".site-group-wcr")
    wcr_group.locator("summary").press("Enter")
    assert wcr_group.get_by_text("WCR Door Codes: 6210", exact=True).is_visible()
    assert desktop.locator(".site-group-wcr").get_by_text("WCR Door Codes: 6210", exact=True).is_visible()
    assert desktop.locator(".site-group-wcr").get_by_text("DRV Door Codes", exact=False).count() == 0
    drv_group = desktop.locator(".site-group-drv")
    drv_group.locator("summary").click()
    assert drv_group.get_by_text(
        "DRV Door Codes: 6363 (GI office), 3636 (GI unit), 2525 (staff break room/scrubs), 7343 (additional DRV office space)",
        exact=True,
    ).is_visible()
    departmentwide_group = desktop.locator(".site-group-departmentwide")
    departmentwide_group.locator("summary").click()
    assert departmentwide_group.get_by_text("DSA GI PAs: Sabrina Han, Megan Palsa, Robbie Molden", exact=True).is_visible()
    assert desktop.get_by_text("WCR Door Codes:", exact=True).evaluate("element => element.tagName") == "STRONG"
    departmentwide_group.scroll_into_view_if_needed()
    desktop.wait_for_timeout(350)
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-people-grouped.png", full_page=False)

    people_tab.press("ArrowRight")
    assert desktop.get_by_role("tab", name="Contacts Phone and voicemail directory", exact=False).get_attribute("aria-selected") == "true"
    assert desktop.locator(".orientation-site-group").count() == 5
    assert desktop.locator("details.orientation-site-group[open]").count() == 0
    directory_access = desktop.locator(".topic-contact-directory")
    directory_access.locator("summary").click()
    directory_access.get_by_role("link", name="KPATHS Facility Information directory", exact=True).wait_for(state="visible")
    assert desktop.get_by_role("heading", name="Dublin", exact=True).is_visible()
    contacts_departmentwide = desktop.locator(".site-group-departmentwide")
    contacts_departmentwide.locator("summary").click()
    assert contacts_departmentwide.get_attribute("open") == ""
    assert "DSA General GI number (for patients): (925) 295-4080" in contacts_departmentwide.inner_text()
    contacts_dublin = desktop.locator(".site-group-dublin")
    contacts_dublin.locator("summary").click()
    assert desktop.locator(".site-group-dublin").get_by_text("James Patricio", exact=False).is_visible()
    assert desktop.get_by_text("DSA General GI number (for patients):", exact=True).evaluate("element => element.tagName") == "STRONG"
    desktop.wait_for_timeout(350)
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-contacts-grouped.png", full_page=False)

    procedures_tab = desktop.get_by_role("tab", name="Procedures Appointment types and documentation", exact=False)
    procedures_tab.click()
    assert desktop.locator(".orientation-procedure-grid").count() == 1
    assert desktop.locator("details.orientation-procedure-group").count() == 4
    assert desktop.locator("details.orientation-site-group").count() == 5
    assert desktop.locator("details.orientation-site-group[open]").count() == 0
    assert desktop.locator(".orientation-procedure-grid summary > i").count() == 5
    for heading in ["Appointment types", "Sedation & flex-sig routing", "Procedure documentation", "Skills Day"]:
        assert desktop.get_by_role("heading", name=heading, exact=True).is_visible()
    desktop.locator(".orientation-card").scroll_into_view_if_needed()
    desktop.wait_for_timeout(250)
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-procedures-collapsed.png", full_page=False)

    type_group = desktop.locator(".procedure-group-types")
    type_group.locator("summary").press("Enter")
    assert type_group.get_by_text("CLNS – Screening/surveillance colonoscopy", exact=True).is_visible()
    routing_group = desktop.locator(".procedure-group-routing")
    routing_group.locator("summary").click()
    assert routing_group.get_by_text("if a patient has ESRD on HD/ PD", exact=False).is_visible()
    assert routing_group.get_by_text("We have flex-sig units", exact=False).is_visible()
    documentation_group = desktop.locator(".procedure-group-documentation")
    documentation_group.locator("summary").click()
    assert documentation_group.get_by_text("For pre-procedure H&P, use .prochpamb smartphrase.", exact=True).is_visible()
    skills_day = desktop.locator(".orientation-skills-day")
    skills_day.locator("summary").click()
    assert skills_day.locator("iframe").is_visible()
    assert skills_day.locator("iframe").get_attribute("title") == "DSA GI Skills Day 2025"
    assert skills_day.locator("iframe").get_attribute("src") == "https://www.youtube-nocookie.com/embed/WYdP1js9NPk?rel=0"
    assert skills_day.get_by_role("link", name="Open on YouTube", exact=True).get_attribute("href") == "https://youtu.be/WYdP1js9NPk"
    chapter_titles = [
        ("Variceal banding", "0:05", 5),
        ("Balloon dilation", "8:57", 537),
        ("Savary dilation", "15:30", 930),
        ("Swimmer's Position for Colonoscopy", "26:37", 1597),
        ("Clipping", "27:15", 1635),
        ("Endoloop", "31:02", 1862),
        ("ERBE Principles", "33:13", 1993),
        ("Spyglass (cholangioscopy)", "35:22", 2122),
        ("Trapezoid basket", "46:56", 2816),
    ]
    chapter_nav = skills_day.get_by_role("navigation", name="Skills Day video chapters")
    assert chapter_nav.is_visible()
    assert chapter_nav.get_by_role("link").count() == 9
    video_box = skills_day.locator(".skills-day-video").bounding_box()
    chapter_box = chapter_nav.bounding_box()
    assert chapter_box["x"] >= video_box["x"] + video_box["width"]
    for title, timestamp, seconds in chapter_titles:
        chapter_link = chapter_nav.get_by_role("link", name=f"{timestamp} {title}", exact=False)
        assert chapter_link.is_visible()
        assert chapter_link.get_attribute("href") == f"https://youtu.be/WYdP1js9NPk?t={seconds}s"
    balloon_chapter = chapter_nav.get_by_role("link", name="8:57 Balloon dilation", exact=False)
    balloon_chapter.click()
    chapter_player_src = skills_day.locator("iframe").get_attribute("src")
    assert chapter_player_src == "https://www.youtube-nocookie.com/embed/WYdP1js9NPk?rel=0&start=537&autoplay=1", chapter_player_src
    assert skills_day.locator("iframe").get_attribute("title") == "DSA GI Skills Day 2025 — Balloon dilation"
    assert balloon_chapter.get_attribute("aria-current") == "true"
    assert chapter_nav.get_by_text("Now playing: Balloon dilation (8:57)", exact=True).is_visible()
    procedures_tab.scroll_into_view_if_needed()
    desktop.wait_for_timeout(350)
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-procedures-accordion.png", full_page=True)

    search = desktop.get_by_role("searchbox", name="Search the field guide")
    search.fill("QuikAction")
    desktop.wait_for_timeout(400)
    assert desktop.locator(".orientation-subtab").count() == 1
    assert desktop.locator(".orientation-card").count() == 1
    assert desktop.locator(".orientation-card").get_by_text("MA-MD Partnership", exact=True).is_visible()
    assert desktop.locator(".orientation-card").evaluate("element => getComputedStyle(element).getPropertyValue('--section-accent').trim()") == "#c65f82"
    search_highlights = desktop.locator(".orientation-content mark.search-highlight")
    assert search_highlights.count() > 0
    assert search_highlights.evaluate_all("elements => elements.every((element) => element.textContent.toLowerCase() === 'quikaction')")
    assert search_highlights.evaluate_all("elements => elements.every((element) => getComputedStyle(element).backgroundImage !== 'none')")
    assert desktop.locator(".topic-ma-results[open]").count() == 1
    assert desktop.locator(".orientation-topic-group[open]").count() == 1
    assert search_highlights.first.is_visible()
    assert search_highlights.first.evaluate("element => { const box = element.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight; }")
    assert desktop.locator(".orientation-results").get_by_text("highlighted", exact=False).is_visible()
    desktop.screenshot(path=OUTPUT / "dsa-gi-orientation-search.png", full_page=False)
    desktop.get_by_role("button", name="Clear search").click()
    assert desktop.locator(".orientation-subtab").count() == 12
    assert desktop.locator(".orientation-card").count() == 1
    assert desktop.locator("mark.search-highlight").count() == 0
    assert desktop.locator(".orientation-content details[open]").count() == 0

    search.fill("prochpamb")
    desktop.wait_for_timeout(300)
    assert desktop.locator(".orientation-subtab").count() == 1
    assert desktop.locator(".procedure-group-documentation[open]").count() == 1
    assert desktop.locator(".orientation-content details[open]").count() == 1
    assert desktop.locator(".orientation-content mark.search-highlight").count() > 0
    desktop.get_by_role("button", name="Clear search").click()

    search.fill("DSAGIGRADNOTE")
    desktop.wait_for_timeout(300)
    assert desktop.locator(".orientation-subtab").count() == 1
    assert desktop.locator(".orientation-card").get_by_text("Choosing Wisely", exact=True).is_visible()
    assert desktop.locator(".orientation-content details").count() == 0
    assert desktop.locator(".orientation-content mark.search-highlight").count() > 0
    assert desktop.get_by_text("DSAGIGRADNOTE", exact=True).is_visible()
    desktop.get_by_role("button", name="Clear search").click()

    assert_path_workflow(desktop)

    mobile = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1, has_touch=True)
    mobile_errors = capture_console_errors(mobile)
    mobile.goto(BASE_URL)
    mobile.wait_for_load_state("networkidle")
    assert_change_log(mobile, BASE_URL, OUTPUT / "dsa-gi-change-log-mobile.png")
    assert_tabs(mobile)
    assert_global_zoom(mobile, mobile=True)
    assert_home(mobile)
    assert_first_clinical_days(mobile)
    assert_department_meeting_resource(mobile, mobile=True)
    assert_july_department_meeting_resource(mobile, mobile=True)
    assert_earlier_calendar_mobile(mobile)
    assert mobile.locator(".countdown-strip").evaluate("element => element.scrollWidth <= element.clientWidth")
    mobile.screenshot(path=OUTPUT / "dsa-gi-home-countdowns-mobile.png", full_page=False)
    mobile.locator(".year-calendar").scroll_into_view_if_needed()
    mobile_calendar_box = mobile.locator(".calendar-main").bounding_box()
    mobile_countdown_box = mobile.locator(".countdown-section").bounding_box()
    assert mobile_countdown_box["y"] + mobile_countdown_box["height"] <= mobile_calendar_box["y"]
    mobile_announcements_box = mobile.locator(".calendar-announcements").bounding_box()
    assert mobile_announcements_box["y"] >= mobile_calendar_box["y"] + mobile_calendar_box["height"]
    mobile.locator(".calendar-announcements").scroll_into_view_if_needed()
    mobile.screenshot(path=OUTPUT / "dsa-gi-calendar-announcements-mobile.png", full_page=False)
    mobile_birthday = assert_mobile_birthday_dialog(mobile, "Steve Cheng", "dsa-gi-calendar-birthday-mobile.png", dismiss="escape")
    mobile_birthday.click()
    mobile.get_by_role("dialog", name="Birthday celebration for Steve Cheng", exact=True).wait_for(state="visible")
    mobile.locator(".birthday-dialog-backdrop").click(position={"x": 4, "y": 4})
    mobile.get_by_role("dialog", name="Birthday celebration for Steve Cheng", exact=True).wait_for(state="detached")
    mobile.wait_for_timeout(100)
    assert mobile_birthday.evaluate("element => document.activeElement === element")
    mobile.locator(".year-calendar").focus()
    mobile_farewell = mobile.get_by_label("Tom's Farewell Happy Hour, Thu · Sep 10, 2026, Barebottle Brewing Co. · Walnut Creek Taproom & Kitchen", exact=True)
    mobile_farewell.click()
    farewell_dialog = mobile.get_by_role("dialog", name="Tom's Farewell Happy Hour details", exact=True)
    assert farewell_dialog.is_visible()
    assert farewell_dialog.get_by_role("img", name="Tom's Farewell Happy Hour event infographic", exact=True).evaluate(
        "image => image.decode().then(() => image.naturalWidth == 1672 && image.naturalHeight == 941)"
    )
    mobile.screenshot(path=OUTPUT / "dsa-gi-calendar-tom-farewell-mobile.png", full_page=False)
    mobile.keyboard.press("Escape")
    farewell_dialog.wait_for(state="detached")
    mobile.wait_for_timeout(100)
    assert mobile_farewell.evaluate("element => document.activeElement === element")
    mobile_event = mobile.locator(".calendar-event-marker").first
    mobile_event.focus()
    mobile.wait_for_timeout(200)
    assert calendar_preview_for(mobile, mobile_event).is_visible()
    assert float(calendar_preview_for(mobile, mobile_event).locator("strong").evaluate("element => getComputedStyle(element).fontSize.replace('px', '')")) >= 15
    mobile.screenshot(path=OUTPUT / "dsa-gi-calendar-mobile.png", full_page=False)
    mobile.locator(".year-calendar").focus()
    mobile.get_by_role("tab", name="Procedure Sedation Criteria", exact=False).click()
    assert_sedation_reference(mobile)
    assert_sedation_clarifications(mobile, touch=True)
    assert_medication_holds(mobile, OUTPUT, mobile=True)
    mobile.screenshot(path=OUTPUT / "dsa-gi-folder-tabs-sedation-mobile.png", full_page=False)
    mobile.get_by_role("tab", name="Podlets", exact=False).click()
    mobile.wait_for_timeout(700)
    assert_coverage_reference(mobile)
    mobile_inbasket_trigger, mobile_inbasket_panel = assert_inbasket_coverage(mobile, mobile=True)
    mobile.screenshot(path=OUTPUT / "dsa-gi-inbasket-coverage-mobile.png", full_page=False)
    assert_inbasket_dismissal(mobile, mobile_inbasket_trigger, mobile_inbasket_panel, mobile=True)
    assert mobile.locator(".pod-card").nth(0).get_by_text("Pod 01", exact=True).is_visible()
    mobile.screenshot(path=OUTPUT / "dsa-gi-folder-tabs-podlets-mobile.png", full_page=True)

    mobile.get_by_role("tab", name="Field Guide", exact=False).click()
    mobile.wait_for_timeout(300)
    assert_orientation_reference(mobile)
    assert_outside_kp_referrals(mobile)
    mobile.locator(".topic-services-outside").scroll_into_view_if_needed()
    mobile.screenshot(path=OUTPUT / "dsa-gi-outside-kp-referrals-mobile.png", full_page=False)
    assert mobile.locator(".orientation-tools").is_visible()
    assert mobile.locator(".orientation-subtabs").evaluate("element => element.scrollWidth > element.clientWidth")
    mobile.screenshot(path=OUTPUT / "dsa-gi-orientation-mobile.png", full_page=False)
    mobile_search = mobile.get_by_role("searchbox", name="Search the field guide")
    mobile_search.fill("QuikAction")
    mobile.wait_for_timeout(300)
    assert mobile.locator(".orientation-subtab").count() == 1
    assert mobile.locator(".topic-ma-results[open]").count() == 1
    assert mobile.locator(".orientation-content mark.search-highlight").count() > 0
    assert mobile.locator(".orientation-content mark.search-highlight").first.is_visible()
    assert mobile.locator(".orientation-content mark.search-highlight").first.evaluate("element => { const box = element.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight; }")
    mobile.screenshot(path=OUTPUT / "dsa-gi-orientation-search-mobile.png", full_page=False)
    mobile.get_by_role("button", name="Clear search").click()
    assert mobile.locator(".orientation-content details[open]").count() == 0
    mobile.get_by_role("tab", name="Communication Approved channels", exact=False).click()
    mobile_email_directory = mobile.locator(".orientation-email-directory")
    mobile_email_directory.locator("summary").click()
    assert mobile_email_directory.locator("tbody tr").count() == 2
    assert mobile_email_directory.locator(".email-directory-body").evaluate("element => element.scrollWidth <= element.clientWidth")
    assert mobile_email_directory.get_by_role("button", name="Copy dsagimdtimeoffrequests@kp.org to clipboard", exact=True).is_visible()
    mobile_pool_party = mobile.locator(".orientation-pool-party")
    mobile_pool_party.locator("summary").click()
    assert mobile_pool_party.locator("tbody tr").count() == 10
    assert mobile_pool_party.locator(".pool-party-body").evaluate("element => element.scrollWidth <= element.clientWidth")
    assert mobile_pool_party.get_by_role("button", name="Copy P NCAL REG THERAPY PLAN to clipboard", exact=True).is_visible()
    mobile_email_directory.scroll_into_view_if_needed()
    mobile.screenshot(path=OUTPUT / "dsa-gi-orientation-communications-mobile.png", full_page=False)
    assert_choosing_wisely(mobile)
    assert mobile.get_by_role("button", name="Expand Choosing Wisely graduation infographic", exact=True).bounding_box()["width"] <= 110
    assert mobile.locator(".cw-smartphrase-grid").evaluate("element => getComputedStyle(element).gridTemplateColumns.split(' ').length") == 1
    mobile.locator(".cw-smartphrase-panel").scroll_into_view_if_needed()
    mobile.screenshot(path=OUTPUT / "dsa-gi-orientation-choosing-wisely-mobile.png", full_page=False)
    mobile.get_by_role("tab", name="Procedures Appointment types and documentation", exact=False).click()
    assert mobile.locator(".orientation-procedure-grid").count() == 1
    assert mobile.locator("details.orientation-site-group[open]").count() == 0
    mobile_skills_day = mobile.locator(".orientation-skills-day")
    mobile_skills_day.locator("summary").click()
    assert mobile_skills_day.locator("iframe").is_visible()
    assert mobile_skills_day.evaluate("element => element.getBoundingClientRect().width <= document.documentElement.clientWidth")
    mobile_video_box = mobile_skills_day.locator(".skills-day-video").bounding_box()
    mobile_chapter_box = mobile_skills_day.locator(".skills-day-chapters").bounding_box()
    assert mobile_chapter_box["y"] >= mobile_video_box["y"] + mobile_video_box["height"]
    assert mobile_skills_day.get_by_role("navigation", name="Skills Day video chapters").get_by_role("link").count() == 9
    assert mobile_skills_day.locator(".skills-day-chapters").evaluate("element => element.scrollWidth <= element.clientWidth")
    assert mobile_skills_day.get_by_role("link", name="26:37 Swimmer's Position for Colonoscopy", exact=False).is_visible()
    mobile_skills_day.scroll_into_view_if_needed()
    mobile.screenshot(path=OUTPUT / "dsa-gi-orientation-skills-day-mobile.png", full_page=False)

    assert_all_section_foldout_toggles(mobile)
    assert_path_workflow(mobile, touch=True)

    compact_mobile = browser.new_page(viewport={"width": 320, "height": 568}, device_scale_factor=1, has_touch=True)
    compact_mobile_errors = capture_console_errors(compact_mobile)
    compact_mobile.goto(BASE_URL)
    compact_mobile.wait_for_load_state("networkidle")
    assert_change_log(compact_mobile, BASE_URL)
    current_month = datetime.now(ZoneInfo("America/Los_Angeles")).month
    for _ in range(abs(current_month - 9)):
        compact_mobile.get_by_role("button", name="Previous month" if current_month > 9 else "Next month", exact=True).click()
    assert_mobile_birthday_dialog(compact_mobile, "Ahilan Arulanandan", "dsa-gi-calendar-birthday-mobile-320.png")
    compact_mobile.get_by_role("tab", name="Podlets", exact=False).click()
    compact_trigger, compact_panel = assert_inbasket_coverage(compact_mobile, mobile=True)
    compact_mobile.screenshot(path=OUTPUT / "dsa-gi-inbasket-mobile-320.png", full_page=False)
    assert_inbasket_dismissal(compact_mobile, compact_trigger, compact_panel, mobile=True)
    assert compact_mobile.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1")

    assert_thanksgiving(desktop, BASE_URL)
    assert_thanksgiving(mobile, BASE_URL, touch=True)
    assert_thanksgiving(compact_mobile, BASE_URL, touch=True)
    assert_acls(desktop, BASE_URL)
    assert_acls(mobile, BASE_URL, touch=True)
    assert_acls(compact_mobile, BASE_URL, touch=True)
    assert_meeting_notes(desktop, BASE_URL, OUTPUT / "oct14-meeting-desktop.png")
    assert_meeting_notes(mobile, BASE_URL, OUTPUT / "oct14-meeting-mobile.png", touch=True)
    assert_meeting_notes(compact_mobile, BASE_URL, touch=True)
    assert_adenoma_erbe(desktop, BASE_URL)
    assert_adenoma_erbe(mobile, BASE_URL, touch=True)
    assert_adenoma_erbe(compact_mobile, BASE_URL, touch=True)
    assert not desktop_errors, desktop_errors
    assert not mobile_errors, mobile_errors
    assert not compact_mobile_errors, compact_mobile_errors
    browser.close()

print("Visual QA passed: persistent upper-right zoom controls across all four primary pages, Home countdowns, the January 2026–January 2027 calendar with month-aware announcements, department resources and GI birthdays, the maintained newest-first What’s New and browser navigation, the July 22-slide ERBE and September 19-slide Four Habits viewers with click, keyboard, touch, fullscreen, month-isolation, and focus behavior, Tom farewell cocktail event, all 12 Field Guide sections with nested accordions except the restored open Choosing Wisely layout, highlighted search matches with automatic accordion reveal, complete email and pool copy controls, Choosing Wisely with expandable infographic, Skills Day video with nine timestamp chapter links, podlet tooltips, portraits, and mobile layout.")
