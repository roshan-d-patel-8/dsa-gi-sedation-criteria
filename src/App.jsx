import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { POLICY_VERSION, policySections } from "./criteria.js";
import { coverageSites, inBasketCoverageGroups } from "./podlets.js";
import { birthdayEvents } from "./birthdays.js";
import { recentFieldGuideUpdates, fieldGuideUpdateLabel } from "./field-guide-updates.js";
import { updateDestinations, destinationHref, readSiteLocation } from "./update-links.js";
import { ergonomicsPresentation } from "./ergonomics.js";
import { medicationHoldSections } from "./medication-holds.js";
import { dtmMedicationGroups } from "./dtm.js";
import orientationSource from "./orientation-source.html?raw";
import pathWorkflowSource from "./path-workflow.html?raw";
import changeLogEntries from "../content/practice-updates.json";
import octoberMeetingNotes from "../content/meeting-notes-2026-10-14.json";
import { MeetingNotesCard, MeetingNotesDialog } from "./MeetingNotes.jsx";
import { WorkflowScreenshotDialog } from "./WorkflowScreenshotDialog.jsx";
import { E2kPage } from "./E2kPage.jsx";
import { AclsAnnouncement } from "./AclsWorkflow.jsx";

const columnLayout = [
  ["optiflow", "or"],
  ["mac", "remimazolam"],
  ["mac-pom", "pleasanton"],
];

const tabs = [
  { id: "home", label: "Calendar", icon: true },
  { id: "sedation", index: "01", label: "Procedure Sedation Criteria" },
  { id: "coverage", index: "02", label: "Podlets" },
  { id: "orientation", index: "03", label: "Field Guide" },
  { id: "dtm", index: "04", label: "Desktop Medicine" },
  { id: "e2k", index: "05", label: "E2K" },
];

const zoomLevels = [90, 100, 110, 125, 140];
const zoomStorageKey = "dsa-gi-page-zoom";

function escapeSearchPattern(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightSearchText(text, query) {
  if (!query) return text;

  const matcher = new RegExp(`(${escapeSearchPattern(query)})`, "gi");
  return String(text).split(matcher).map((part, index) => (
    part.toLowerCase() === query.toLowerCase()
      ? <mark className="search-highlight search-highlight-inline" key={`${part}-${index}`}>{part}</mark>
      : part
  ));
}

const companionSites = [
  {
    id: "conjunctions",
    label: "Conjunctions",
    caption: "When our paths cross",
    href: "https://roshan-d-patel-8.github.io/conjunction/",
    description: "Password-gated DSA GI co-location board: when you were last, and will next be, at the same site as each colleague.",
  },
];

const e2kMilestone = {
  label: "E2K — GI go-live", date: "2027-01-13", displayDate: "Wed · Jan 13, 2027", tone: "way",
  href: "?tab=e2k", cta: "Open the E2K guide",
};

const countdowns = [
  { label: "Aysha Aslam — first day", date: "2026-09-28", displayDate: "Mon · Sep 28, 2026" },
  { label: "Dublin — closure / last booking day", date: "2026-10-02", displayDate: "Fri · Oct 2, 2026", tone: "gold" },
  { label: "NorCal in-person TPIP — Oakland", date: "2026-10-17", displayDate: "Sat · Oct 17, 2026" },
  { label: "Pleasanton soft launch — Room 1", date: "2026-10-19", displayDate: "Mon · Oct 19, 2026", tone: "gold" },
  {
    label: "2026 TPMG POS and JAMM Survey",
    date: "2026-10-21",
    displayDate: "Wed · Oct 21, 2026",
    href: "https://tpmghr.kp.org/physician-opinion-survey",
    cta: "Take the survey",
    tone: "way",
    updateNote: "Deadline updated to October 21.",
  },
  { label: "Pleasanton — Room 2 opens", date: "2026-11-02", displayDate: "Mon · Nov 2, 2026", tone: "gold" },
  e2kMilestone,
];

const calendarArtEvents = [
  {
    id: "gi-holiday-party",
    label: "GI Holiday Party",
    date: "2026-12-19",
    startDateTime: "2026-12-19T18:00:00-08:00",
    displayDate: "Sat · Dec 19, 2026 · 6 PM",
    venue: "The Greenery",
    address: "1551 Marchbanks Dr, Walnut Creek, CA 94598",
    image: "gi-holiday-party-2026-12-19.jpg",
    imageAspectRatio: "3 / 4",
    poster: true,
    marker: "tree",
  },
  {
    label: "Thanksgiving Networking Lunch",
    date: "2026-11-02",
    startDateTime: "2026-11-02T12:30:00-08:00",
    displayDate: "Mon · Nov 2, 2026 · 12:30–1:30 PM",
    venue: "Oaks Conference Rooms",
    image: "thanksgiving-networking-lunch-2026-11-02.png",
    imageAspectRatio: "946 / 729",
    eyebrow: "Featuring: The Walnut Awards!",
    marker: "meal",
    nominationUrl: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=xHuKPzfjpUeg_A1RLA4F8dmV0_O2WPRFs-_E3YU7z6xUMUlPTUZQNVlSNkNXQkw1MFcwWjlMUFVIMC4u&origin=QRCode",
    description: [
      "You are invited to our Thanksgiving Networking Lunch.",
      "An award for our colleagues from our colleagues. Scan QR code to submit your nominations.",
      "Join us for an afternoon of fun, music, great food, and recognition as we celebrate together in the Oaks Conference Rooms. We look forward to seeing you there!",
    ],
  },
  {
    label: "Omar Al-Shuwaykh — first clinical day",
    date: "2026-08-31",
    displayDate: "Mon · Aug 31, 2026",
    image: "omar-first-clinical-day-2026-08-31.jpg",
    eyebrow: "Welcome to DSA Gastroenterology",
    marker: "star",
  },
  {
    label: "Aysha Aslam — first clinical day",
    date: "2026-10-05",
    displayDate: "Mon · Oct 5, 2026",
    image: "aysha-first-clinical-day-2026-10-05.jpg",
    eyebrow: "Welcome to DSA Gastroenterology",
    marker: "star",
  },
  {
    label: "Tom's Farewell Happy Hour",
    date: "2026-09-10",
    displayDate: "Thu · Sep 10, 2026",
    venue: "Barebottle Brewing Co. · Walnut Creek Taproom & Kitchen",
    image: "toms-farewell-happy-hour-2026-09-10.png",
    eyebrow: "Raise a glass for Tom",
  },
  {
    label: "GI Monthly Happy Hour",
    date: "2026-10-22",
    displayDate: "Thu · Oct 22, 2026 · 5:30–6:00 PM arrival",
    venue: "Bare Bottle Brewery · Across the street from WCR Kaiser",
    image: "gi-monthly-happy-hour-2026-10-22.png",
    eyebrow: "Connect with colleagues",
  },
];

const monthlyAnnouncements = {
  "2026-09": [
    {
      label: "Pharmacy Authorization form for Desktop Medicine",
      kind: "Reminder",
      date: "2026-09-14",
      displayDate: "Due Sep 14",
      month: "SEP",
      day: "14",
      tone: "deadline",
    },
    {
      label: "NCAL GI 2-hour TPIP makeup",
      kind: "Save the date",
      date: "2026-11-05T18:00:00-08:00",
      displayDate: "Nov 5 · 6–8 PM",
      month: "NOV",
      day: "05",
      tone: "save-date",
    },
  ],
};

const monthlyMeetingAnnouncements = {
  "2026-12": [
    {
      title: "E2K launch date change",
      presenter: "Roshan",
      details: (
        <p>
          DSA GI go-live has moved to <strong><time dateTime={e2kMilestone.date}>{e2kMilestone.displayDate}</time></strong>.{" "}
          <a href={e2kMilestone.href}>Open the E2K launch site</a>.
        </p>
      ),
    },
    { title: "Walnut Creek MA staffing updates", presenter: "Courtney" },
    { title: "FibroScan nomenclature — focus on “transient elastography”", presenter: "Roshan" },
    {
      title: "Christmas party",
      presenter: "Roshan",
      details: <p>“Christmas. Dress your festive best.”</p>,
    },
    { title: "Christmas gifts to staff", presenter: "Courtney" },
    { title: "Needs Plan List", presenter: "Kirsten" },
    { title: "Antioch desk space updates", presenter: "Roshan" },
    {
      title: "B/C call clarification",
      presenter: "Ahilan",
      details: <p>B/C call provides backup for weekday overnight call and appears in Lightning Bolt. If you need to make plans on an evening when you’re assigned B or C call, arrange a swap and notify the DSA GI MDs listserv at <a href="mailto:dsagimds@kp.org">dsagimds@kp.org</a>.</p>,
    },
    {
      id: "pleasanton-booking-comment",
      title: "Pleasanton triaging",
      presenter: "Ahilan",
      details: (
        <>
          <p>One Walnut Creek room has been closing intermittently. Staff from Antioch and Walnut Creek are helping Pleasanton open a third room to keep the backlog from growing. Please identify more cases that can go to Pleasanton.</p>
          <p>When triaging, start the booking comment with <strong>PLS</strong> so schedulers can filter by the first word. In clinic, if a patient lives near Pleasanton and meets the <a href={destinationHref("pleasanton-criteria")}>Pleasanton criteria</a>, you can place a case request using Ahilan’s as a template.</p>
        </>
      ),
    },
  ],
};

const fourHabitsVideo = {
  id: "four-habits-habit-zero",
  title: "The Four Habits (featuring Habit Zero!)",
  duration: "3:39",
  watchUrl: "https://youtu.be/8v02PAIYWyw",
  embedUrl: "https://www.youtube-nocookie.com/embed/8v02PAIYWyw?rel=0",
  description: "A short overview of Habit Zero and the Four Habits for patient conversations.",
};

function fourHabitsVideoMarkup(video = fourHabitsVideo) {
  return `
    <div class="patient-communication-video" data-video-id="${video.id}">
      <header>
        <span>Companion video · ${video.duration}</span>
        <h4>${video.title}</h4>
        <p>${video.description}</p>
      </header>
      <div class="patient-communication-player">
        <iframe src="${video.embedUrl}" title="${video.title}"
          loading="lazy" referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen></iframe>
      </div>
      <a href="${video.watchUrl}" target="_blank" rel="noreferrer">Watch on YouTube · ${video.duration} ↗</a>
    </div>
  `;
}

const monthlyDepartmentResources = {
  "2026-07": [
    {
      id: "erbe-settings-and-upper-emr",
      title: "ERBE Settings and Upper EMR",
      description: "Electrosurgical settings and practical upper-GI polypectomy guidance.",
      assetPath: "department-meeting-resources/2026-07/erbe-settings-and-upper-emr",
      slideTitles: [
        "ERBE Settings and Upper EMR Thoughts",
        "Endoscopic Management of Iatrogenic Rectal Perforation",
        "Endoluminal Repair of Iatrogenic Colonic Perforation",
        "Pedal to the Metal",
        "WCR ERBE — Endo Cut Q and Forced Coag",
        "DRV ERBE — Colon Polypectomy Settings",
        "DRV ERBE — Right-Colon Polypectomy Settings",
        "DRV ERBE — Stomach/PE Polypectomy Settings",
        "Endo Cut Q",
        "Forced Coag for Polypectomy",
        "WCR ERBE — Endo Cut I and Soft Coag",
        "Soft Coag — Tissue Desiccation",
        "Soft Coag Snare Tip — Polypectomy Edges",
        "Soft Coag Snare Tip — Bleeding Vessel",
        "Endo Cut I",
        "DRV ERBE — Coagulation Forceps Setting",
        "DRV ERBE — Snare Tip Setting",
        "Hot Avulsion Sequence",
        "Gastric Polyp Removal Guidelines",
        "Polypectomy Technique by Size",
        "Gastric Polyps — Practical Approach",
        "Duodenal Polyps",
      ],
    },
  ],
  "2026-09": [
    {
      id: "four-habits",
      title: "The Four Habits",
      companionVideo: fourHabitsVideo,
      description: "A user’s guide for difficult conversations.",
      assetPath: "department-meeting-resources/2026-09/the-four-habits",
      slideTitles: [
        "The Four Habits — A user’s guide for difficult conversations",
        "Let’s name them",
        "The Four Habits overview",
        "Invest in the beginning",
        "Elicit the patient perspective",
        "Invest in the end",
        "Empathy",
        "Sample empathic statements",
        "Feelings vocabulary",
        "Empathy batting practice",
        "Difficult conversations",
        "Difficult conversations framework",
        "Pause and reset",
        "The difficult-conversation holy trinity",
        "Align",
        "Pivot",
        "Feeling weird is normal",
        "Thank you",
        "Thank you",
      ],
    },
    {
      id: "immunotherapy-induced-hepatitis",
      title: "Immunotherapy-Induced Hepatitis",
      description: "Topic Based Discussion · September 21, 2026.",
      assetPath: "department-meeting-resources/2026-09/immunotherapy-induced-hepatitis",
      slideTitles: [
        "Immunotherapy Induced Hepatitis",
        "Overview",
        "Who Gets ICI hepatitis?",
        "ICI Agents",
        "Presentation",
        "What to do first?",
        "Diagnostic Approach",
        "CTCAE Grading",
        "Initial Treatment",
        "What to do now?",
        "Steroid Refractory Disease",
        "Role of Biopsy",
        "Steroid Refractory Immunosuppression",
        "Cholestatic Variant",
        "Steroid Taper",
      ],
    },
  ],
  "2026-12": [
    {
      id: "caring-moments",
      title: "Caring Moments",
      description: "Patient feedback recognizing the DSA Gastroenterology team.",
      assetPath: "department-meeting-resources/2026-12/caring-moments",
      slideTitles: [
        "Caring Moments — DSA Gastroenterology",
        "Caring Moments — Omar Al-Shuwaykh and Ahilan Arulanandan",
        "Caring Moments — Aysha Aslam and Mariel Bailey",
        "Caring Moments — Simon Chan and Steve Cheng",
        "Caring Moments — Daniel Chung and Erina Foster",
        "Caring Moments — Sanjay Garuda and Courtney Gonzales",
        "Caring Moments — Jagrati Mathur and Maureen Morgan",
        "Caring Moments — Chun Ouyang and Katharine Ozeki",
        "Caring Moments — Anish Patel and Kirsten Regalia",
        "Caring Moments — Suk Seo and Arun Suryaprasad",
        "Caring Moments — Samuel Tesfay and Ying Wang",
        "Our PAs — Sabrina Han, Megan Palsa, and Robbie Molden",
        "More patient voices — Omar Al-Shuwaykh, Mariel Bailey, Simon Chan, and Daniel Chung",
        "More patient voices — Erina Foster and Jagrati Mathur",
        "More patient voices — Maureen Morgan and Chun Ouyang",
        "More patient voices — Katharine Ozeki, Kirsten Regalia, and Samuel Tesfay",
      ],
    },
  ],
};

function pacificToday() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day));
}

function daysUntil(date, today = pacificToday()) {
  const [year, month, day] = date.split("-").map(Number);
  return Math.ceil((Date.UTC(year, month - 1, day) - today) / 86_400_000);
}

function ConjunctionIcon() {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" focusable="false">
      <circle cx="15" cy="20" r="10.5" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="25" cy="20" r="10.5" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <path d="M20 11.1a10.5 10.5 0 0 1 0 17.8a10.5 10.5 0 0 1 0-17.8z" fill="currentColor" opacity=".85" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className="calendar-tab-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M7.5 3v4M16.5 3v4M3.5 10h17M8 14h1M12 14h1M16 14h1M8 17h1M12 17h1" />
    </svg>
  );
}

function ZoomIcon() {
  return (
    <svg className="zoom-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.25" />
      <path d="m15.2 15.2 4.6 4.6M10.5 7.6v5.8M7.6 10.5h5.8" />
    </svg>
  );
}

function BirthdayCupcakeIcon() {
  return (
    <svg className="birthday-cupcake-icon" viewBox="0 0 44 44" aria-hidden="true">
      <path className="birthday-flame" d="M22 2.8c3.1 3.2 3.2 6.1.2 8.6-3.4-2.2-3.5-5.3-.2-8.6Z" />
      <path className="birthday-candle" d="M19.7 10.5h4.7v10.2h-4.7z" />
      <path className="birthday-frosting" d="M10.2 25.1c0-3.2 2.5-5.7 5.6-5.7.7-3 3.3-5.2 6.5-5.2 3.3 0 6.1 2.5 6.6 5.8 2.8.4 4.9 2.8 4.9 5.7 0 1.4-.5 2.7-1.3 3.7H11.7c-.9-1.1-1.5-2.6-1.5-4.3Z" />
      <path className="birthday-wrapper" d="m13.4 28.4 2.3 12.1h13l2.2-12.1H13.4Z" />
      <path className="birthday-wrapper-line" d="m18 29.6.8 9.4m7.2-9.4-.8 9.4" />
      <circle className="birthday-sprinkle sprinkle-one" cx="17.2" cy="23.3" r="1.2" />
      <circle className="birthday-sprinkle sprinkle-two" cx="23" cy="19.7" r="1.2" />
      <circle className="birthday-sprinkle sprinkle-three" cx="28.2" cy="24" r="1.2" />
    </svg>
  );
}

function ClinicalDayStarIcon() {
  return (
    <svg className="clinical-day-star-icon" viewBox="0 0 44 44" aria-hidden="true">
      <path d="m22 4 5.4 11 12.1 1.8-8.8 8.6 2.1 12.1L22 31.8l-10.8 5.7 2.1-12.1-8.8-8.6L16.6 15 22 4Z" />
    </svg>
  );
}

function MealIcon() {
  return <svg className="meal-icon" viewBox="0 0 44 44" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="23" cy="22" r="10" /><circle cx="23" cy="22" r="6" />
    <path d="M6 7v11c0 4 6 4 6 0V7M9 7v30M39 7c-5 6-5 12 0 14v16M39 7v14" />
  </svg>;
}

function HolidayTreeIcon() {
  return (
    <svg className="holiday-tree-icon" viewBox="0 0 44 44" aria-hidden="true">
      <path d="M22 4.5 12 17h5l-8 9h6l-8 8h30l-8-8h6l-8-9h5Z" fill="#147879" stroke="#0c4d51" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M20 35h4v5h-4z" fill="#81502d" />
      <circle cx="22" cy="17" r="2.2" fill="#ffe0a1" />
      <circle cx="16" cy="28" r="2.3" fill="#bb3036" />
      <circle cx="28" cy="29" r="2.3" fill="#ffe0a1" />
    </svg>
  );
}

function CocktailIcon() {
  return (
    <svg className="cocktail-icon" viewBox="0 0 44 44" aria-hidden="true">
      <path className="cocktail-glass" d="M7.5 8.2h29L23.8 23.8v10.5h7.1v3.2H13.2v-3.2h7.1V23.8L7.5 8.2Z" />
      <path className="cocktail-drink" d="M12.3 12.2h19.4l-4.4 5.4H16.7l-4.4-5.4Z" />
      <path className="cocktail-straw" d="m27.7 18.1 6.6-11.3" />
      <circle className="cocktail-garnish" cx="32.9" cy="9.1" r="3.8" />
    </svg>
  );
}

function PresentationViewer({ resource, onClose }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [fallbackFullscreen, setFallbackFullscreen] = useState(false);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const touchStartX = useRef(null);

  const totalSlides = resource?.slideTitles.length || 0;
  const slideNumber = String(slideIndex + 1).padStart(2, "0");
  const slideSrc = resource
    ? `${import.meta.env.BASE_URL}${resource.assetPath}/slide-${slideNumber}.webp`
    : "";

  function goToSlide(nextIndex) {
    setSlideIndex(Math.max(0, Math.min(totalSlides - 1, nextIndex)));
  }

  async function closeViewer() {
    if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
    if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
    onClose();
  }

  async function toggleFullscreen() {
    if (fallbackFullscreen) {
      setFallbackFullscreen(false);
      return;
    }

    const activeFullscreen = document.fullscreenElement || document.webkitFullscreenElement;
    if (activeFullscreen) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      return;
    }

    const requestFullscreen = dialogRef.current?.requestFullscreen || dialogRef.current?.webkitRequestFullscreen;
    if (!requestFullscreen) {
      setFallbackFullscreen((active) => !active);
      return;
    }

    try {
      await requestFullscreen.call(dialogRef.current);
    } catch {
      setFallbackFullscreen((active) => !active);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeViewer();
      return;
    }
    if (["ArrowRight", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      goToSlide(slideIndex + 1);
      return;
    }
    if (["ArrowLeft", "PageUp"].includes(event.key)) {
      event.preventDefault();
      goToSlide(slideIndex - 1);
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      goToSlide(0);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      goToSlide(totalSlides - 1);
      return;
    }
    if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      toggleFullscreen();
      return;
    }
    if (event.key !== "Tab" || !dialogRef.current) return;

    const focusable = Array.from(dialogRef.current.querySelectorAll("button:not(:disabled)"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  useEffect(() => {
    if (!resource) return undefined;
    const priorFocus = document.activeElement;
    setSlideIndex(0);
    setFallbackFullscreen(false);
    document.body.classList.add("presentation-open");
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.classList.remove("presentation-open");
      if (priorFocus instanceof HTMLElement) priorFocus.focus();
    };
  }, [resource]);

  useEffect(() => {
    function updateFullscreenState() {
      setNativeFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
    }
    document.addEventListener("fullscreenchange", updateFullscreenState);
    document.addEventListener("webkitfullscreenchange", updateFullscreenState);
    return () => {
      document.removeEventListener("fullscreenchange", updateFullscreenState);
      document.removeEventListener("webkitfullscreenchange", updateFullscreenState);
    };
  }, []);

  useEffect(() => {
    if (!resource) return undefined;
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [resource, slideIndex, totalSlides, fallbackFullscreen]);

  useEffect(() => {
    if (!resource) return;
    [slideIndex - 1, slideIndex + 1]
      .filter((index) => index >= 0 && index < totalSlides)
      .forEach((index) => {
        const image = new Image();
        image.src = `${import.meta.env.BASE_URL}${resource.assetPath}/slide-${String(index + 1).padStart(2, "0")}.webp`;
      });
  }, [resource, slideIndex, totalSlides]);

  if (!resource) return null;

  const isFullscreen = nativeFullscreen || fallbackFullscreen;
  const currentTitle = resource.slideTitles[slideIndex];

  return createPortal(
    <div
      className="presentation-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && closeViewer()}
    >
      <section
        className={`presentation-dialog${fallbackFullscreen ? " is-fallback-fullscreen" : ""}`}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="presentation-title"
        aria-describedby="presentation-instructions"
      >
        <header className="presentation-header">
          <div>
            <small>{resource.contextLabel || "Department meeting resource"}</small>
            <h2 id="presentation-title">{resource.title}</h2>
          </div>
          <div className="presentation-header-actions">
            <button type="button" onClick={toggleFullscreen} aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}>
              <span aria-hidden="true">{isFullscreen ? "↙" : "⛶"}</span>
              <strong>{isFullscreen ? "Exit full screen" : "Full screen"}</strong>
            </button>
            <button className="presentation-close" type="button" onClick={closeViewer} ref={closeButtonRef} aria-label={`Close ${resource.title} presentation`}>
              <span aria-hidden="true">×</span>
            </button>
          </div>
        </header>

        <div
          className="presentation-stage"
          onTouchStart={(event) => { touchStartX.current = event.changedTouches[0].clientX; }}
          onTouchEnd={(event) => {
            if (touchStartX.current === null) return;
            const distance = event.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(distance) > 45) goToSlide(slideIndex + (distance < 0 ? 1 : -1));
            touchStartX.current = null;
          }}
        >
          <button
            className="presentation-arrow presentation-arrow-previous"
            type="button"
            onClick={() => goToSlide(slideIndex - 1)}
            disabled={slideIndex === 0}
            aria-label="Previous slide"
          >
            <span aria-hidden="true">←</span>
          </button>

          <figure className="presentation-slide">
            <button
              className="presentation-slide-advance"
              type="button"
              onClick={() => goToSlide(slideIndex + 1)}
              disabled={slideIndex === totalSlides - 1}
              aria-label={slideIndex === totalSlides - 1 ? "Final slide" : `Advance to slide ${slideIndex + 2}`}
            >
              <img src={slideSrc} alt={`${currentTitle}. Slide ${slideIndex + 1} of ${totalSlides}.`} draggable="false" />
            </button>
            <figcaption aria-live="polite">
              <span>Slide {slideIndex + 1} of {totalSlides}</span>
              <strong>{currentTitle}</strong>
            </figcaption>
          </figure>

          <button
            className="presentation-arrow presentation-arrow-next"
            type="button"
            onClick={() => goToSlide(slideIndex + 1)}
            disabled={slideIndex === totalSlides - 1}
            aria-label="Next slide"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <footer className="presentation-footer">
          <div
            className="presentation-progress"
            role="progressbar"
            aria-label="Presentation progress"
            aria-valuemin="1"
            aria-valuemax={totalSlides}
            aria-valuenow={slideIndex + 1}
          >
            <span style={{ width: `${((slideIndex + 1) / totalSlides) * 100}%` }} />
          </div>
          <p id="presentation-instructions">Click the slide or use ← → to advance · F for full screen · Esc to close</p>
        </footer>
      </section>
    </div>,
    document.body,
  );
}

const calendarMonths = Array.from({ length: 13 }, (_, index) => new Date(Date.UTC(2026, index, 1)).toISOString().slice(0, 7));
const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function CalendarPreview({ id, className, children, placement = "below" }) {
  const anchorRef = useRef(null);
  const previewRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState(null);

  useLayoutEffect(() => {
    const marker = anchorRef.current?.parentElement;
    if (!marker) return undefined;
    const show = (event) => {
      if (event.type === "pointerenter" && event.pointerType !== "mouse") return;
      setVisible(true);
    };
    const hide = () => {
      setVisible(false);
      setPosition(null);
    };
    marker.addEventListener("pointerenter", show);
    marker.addEventListener("pointerleave", hide);
    marker.addEventListener("focus", show);
    marker.addEventListener("blur", hide);
    if (marker.getAttribute("aria-haspopup") === "dialog") marker.addEventListener("click", hide);
    return () => {
      marker.removeEventListener("pointerenter", show);
      marker.removeEventListener("pointerleave", hide);
      marker.removeEventListener("focus", show);
      marker.removeEventListener("blur", hide);
      marker.removeEventListener("click", hide);
    };
  }, []);

  useLayoutEffect(() => {
    if (!visible) return undefined;
    const marker = anchorRef.current?.parentElement;
    const preview = previewRef.current;
    if (!marker || !preview) return undefined;
    const updatePosition = () => {
      const anchor = marker.getBoundingClientRect();
      const card = preview.getBoundingClientRect();
      const margin = 12;
      const gap = 10;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      const above = anchor.top - card.height - gap;
      const below = anchor.bottom + gap;
      let top = placement === "above" ? above : below;
      if (placement === "above" && above < margin) top = below;
      if (placement === "below" && below + card.height > viewportHeight - margin) top = above;
      const next = {
        left: Math.max(margin, Math.min(anchor.right - card.width, viewportWidth - card.width - margin)),
        top: Math.max(margin, Math.min(top, viewportHeight - card.height - margin)),
      };
      setPosition((previous) => previous?.left === next.left && previous?.top === next.top ? previous : next);
    };
    updatePosition();
    const observer = new ResizeObserver(updatePosition);
    observer.observe(preview);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [visible, placement]);

  return (
    <>
      <span ref={anchorRef} hidden />
      {createPortal(
        <span
          ref={previewRef}
          className={`${className} calendar-floating-preview`}
          id={id}
          role="tooltip"
          style={{ left: position?.left ?? 12, top: position?.top ?? 12, visibility: visible && position ? "visible" : "hidden", opacity: visible && position ? 1 : 0 }}
        >
          {children}
        </span>,
        document.body,
      )}
    </>
  );
}

function BirthdayDialog({ birthday, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!birthday) return undefined;
    const pageSurface = document.querySelector(".page-zoom-surface");
    document.body.classList.add("birthday-dialog-open");
    pageSurface?.setAttribute("inert", "");
    closeButtonRef.current?.focus({ preventScroll: true });

    function closeOnEscape(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("birthday-dialog-open");
      pageSurface?.removeAttribute("inert");
    };
  }, [birthday, onClose]);

  if (!birthday) return null;

  return createPortal(
    <div
      className="birthday-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        id="birthday-celebration-dialog"
        className="birthday-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`Birthday celebration for ${birthday.name}`}
      >
        <button
          className="birthday-dialog-close"
          type="button"
          aria-label="Close birthday card"
          onClick={onClose}
          ref={closeButtonRef}
        >
          ×
        </button>
        <span className="birthday-dialog-portrait">
          <img src={`${import.meta.env.BASE_URL}portraits/${birthday.photo}`} alt="" />
          <BirthdayCupcakeIcon />
        </span>
        <span className="birthday-dialog-copy">
          <small>Celebrate a colleague · {birthday.displayDate}</small>
          <strong>Happy Birthday,<br />{birthday.name}!</strong>
          <span>Wishing you a wonderful day.</span>
        </span>
      </section>
    </div>,
    document.body,
  );
}

function SocialEventDialog({ event, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!event) return undefined;
    const pageSurface = document.querySelector(".page-zoom-surface");
    document.body.classList.add("social-event-dialog-open");
    pageSurface?.setAttribute("inert", "");
    closeButtonRef.current?.focus({ preventScroll: true });

    function closeOnEscape(keyEvent) {
      if (keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        onClose();
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("social-event-dialog-open");
      pageSurface?.removeAttribute("inert");
    };
  }, [event, onClose]);

  if (!event) return null;

  return createPortal(
    <div
      className="social-event-dialog-backdrop"
      onPointerDown={(pointerEvent) => {
        if (pointerEvent.target === pointerEvent.currentTarget) onClose();
      }}
    >
      <section
        id="social-event-dialog"
        className={event.poster ? "social-event-dialog has-portrait-poster" : "social-event-dialog"}
        role="dialog"
        aria-modal="true"
        aria-label={`${event.label} details`}
        onKeyDown={(keyEvent) => {
          if (keyEvent.key !== "Tab") return;
          const targets = Array.from(keyEvent.currentTarget.querySelectorAll("button, a[href]"));
          const first = targets[0];
          const last = targets[targets.length - 1];
          if (keyEvent.shiftKey && document.activeElement === first) {
            keyEvent.preventDefault(); last.focus();
          } else if (!keyEvent.shiftKey && document.activeElement === last) {
            keyEvent.preventDefault(); first.focus();
          }
        }}
      >
        <button
          className="social-event-dialog-close"
          type="button"
          aria-label="Close event details"
          onClick={onClose}
          ref={closeButtonRef}
        >
          ×
        </button>
        <div className="social-event-poster">
          <img
            className={`social-event-dialog-art${event.marker === "star" ? " clinical-day-art" : ""}`}
            src={`${import.meta.env.BASE_URL}${event.image}`}
            alt={`${event.label} event infographic`}
            style={event.imageAspectRatio ? { aspectRatio: event.imageAspectRatio } : undefined}
          />
          {event.nominationUrl && <a className="event-qr-link" href={event.nominationUrl} target="_blank" rel="noreferrer"
            aria-label="Open Walnut Awards nomination form from QR code (opens in a new tab)" title="Open Walnut Awards nomination form">
            <span className="sr-only">Open Walnut Awards nomination form</span>
          </a>}
        </div>
        <div className="social-event-dialog-copy">
          {event.eyebrow && <small>{event.eyebrow}</small>}
          <strong>{event.label}</strong>
          <time dateTime={event.startDateTime || event.date}>{event.displayDate}</time>
          {event.venue && <em>{event.venue}</em>}
          {event.address && <address>{event.address}</address>}
          {event.description?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {event.nominationUrl && <a className="social-event-cta" href={event.nominationUrl} target="_blank" rel="noreferrer">
            Open Walnut Awards nomination form <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
          </a>}
        </div>
      </section>
    </div>,
    document.body,
  );
}

const pixelDigits = [
  ["11111", "10001", "10001", "10001", "10001", "10001", "11111"],
  ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  ["11111", "00001", "00001", "11111", "10000", "10000", "11111"],
  ["11111", "00001", "00001", "01111", "00001", "00001", "11111"],
  ["10001", "10001", "10001", "11111", "00001", "00001", "00001"],
  ["11111", "10000", "10000", "11111", "00001", "00001", "11111"],
  ["11111", "10000", "10000", "11111", "10001", "10001", "11111"],
  ["11111", "00001", "00001", "00010", "00100", "00100", "00100"],
  ["11111", "10001", "10001", "11111", "10001", "10001", "11111"],
  ["11111", "10001", "10001", "11111", "00001", "00001", "11111"],
];

function PixelNumber({ value }) {
  const digits = String(value).split("");
  return (
    <svg className="pixel-number" viewBox={`0 0 ${digits.length * 6 - 1} 7`} aria-hidden="true" shapeRendering="crispEdges">
      {digits.flatMap((digit, index) => pixelDigits[Number(digit)].flatMap((row, y) =>
        row.split("").flatMap((pixel, x) => pixel === "1" ? <rect key={`${index}-${x}-${y}`} x={index * 6 + x} y={y} width=".85" height=".85" /> : [])
      ))}
    </svg>
  );
}

function CountdownDialog({ item, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const isOpen = Boolean(item);
  useEffect(() => {
    if (!isOpen) return undefined;
    const surface = document.querySelector(".page-zoom-surface");
    surface?.setAttribute("inert", "");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const handleKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "Tab") {
        const targets = dialogRef.current.querySelectorAll("button, a[href]");
        const first = targets[0];
        const last = targets[targets.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      surface?.removeAttribute("inert");
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);
  if (!item) return null;
  return createPortal(
    <div className="social-event-dialog-backdrop" onPointerDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section ref={dialogRef} className={`countdown-dialog tone-${item.tone || "blue"}`} role="dialog" aria-modal="true" aria-labelledby="countdown-dialog-title">
        <button ref={closeRef} className="social-event-dialog-close" type="button" aria-label="Close milestone details" onClick={onClose}>×</button>
        <small>Upcoming milestone</small>
        <div className="countdown-dialog-number"><strong className="sr-only">{item.days}</strong><PixelNumber value={item.days} /><span>{item.days === 1 ? "day" : "days"} remaining</span></div>
        <h2 id="countdown-dialog-title">{item.label}</h2>
        <time dateTime={item.date}>{item.displayDate}</time>
        {item.updateNote && <span className="deadline-update-note">{item.updateNote}</span>}
        {item.href && <a className="countdown-cta" href={item.href} target="_blank" rel="noreferrer">{item.cta}<span aria-hidden="true">↗</span></a>}
      </section>
    </div>, document.body,
  );
}

function CountdownTiles({ items }) {
  const [activeItem, setActiveItem] = useState(null);
  const triggerRef = useRef(null);
  const shortLabels = {
    "2026-09-28": "Aslam", "2026-10-02": "Dublin", "2026-10-21": "Survey",
    "2026-10-17": "TPIP", "2026-10-19": "PL · Rm 1", "2026-11-02": "PL · Rm 2", [e2kMilestone.date]: "E2K",
  };
  const closeDetails = useCallback(() => {
    setActiveItem(null);
    requestAnimationFrame(() => {
      const target = triggerRef.current?.isConnected ? triggerRef.current : document.querySelector(".countdown-card, #home-tab");
      target?.focus({ preventScroll: true });
    });
  }, []);
  // Resolve the open item against the refreshed Pacific date as well as the tiles.
  const currentItem = items.find((item) => item.date === activeItem);
  useEffect(() => {
    if (activeItem && !currentItem) closeDetails();
  }, [activeItem, currentItem, closeDetails]);
  if (!items.length) return null;
  return (
    <section className="countdown-section" aria-label="Upcoming milestones">
      <header className="countdown-header"><h2>Countdowns</h2><small>Days to go</small></header>
      <div className="countdown-strip">
        {items.map((item) => {
          const tooltipId = `countdown-details-${item.date}`;
          return (
            <button className={`countdown-card tone-${item.tone || "blue"}${item.updateNote ? " has-deadline-update" : ""}`} type="button" key={item.date}
              aria-label={`${item.label}, ${item.days} ${item.days === 1 ? "day" : "days"} remaining, ${item.displayDate}${item.updateNote ? `, ${item.updateNote}` : ""}`}
              aria-describedby={tooltipId} aria-haspopup="dialog" onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setActiveItem(item.date);
              }}>
              {item.updateNote && <span className="deadline-update-dot" aria-hidden="true" />}
              <span className="countdown-number"><strong className="sr-only">{item.days}</strong><PixelNumber value={item.days} /><span>{item.days === 1 ? "day" : "days"}</span></span>
              <span className="countdown-short-label">{shortLabels[item.date] || item.label}</span>
              <time className="sr-only" dateTime={item.date}>{item.displayDate}</time>
              <CalendarPreview id={tooltipId} className={`countdown-tooltip tone-${item.tone || "blue"}`}>
                <small>{item.days} {item.days === 1 ? "day" : "days"} remaining</small>
                <strong>{item.label}</strong>
                <time dateTime={item.date}>{item.displayDate}</time>
                {item.updateNote && <span className="deadline-update-note">{item.updateNote}</span>}
                {item.cta && <em>{item.cta} ↗ · Open details</em>}
              </CalendarPreview>
            </button>
          );
        })}
      </div>
      <CountdownDialog item={currentItem} onClose={closeDetails} />
    </section>
  );
}

function DepartmentCalendar({ upcomingCountdowns, today, initialMonth }) {
  const todayDate = new Date(today).toISOString().slice(0, 10);
  const [monthPosition, setMonthPosition] = useState(() => {
    const requestedPosition = calendarMonths.indexOf(initialMonth);
    return requestedPosition >= 0 ? requestedPosition : Math.max(0, calendarMonths.findLastIndex((month) => month <= todayDate.slice(0, 7)));
  });
  const [activeResource, setActiveResource] = useState(null);
  const [activeBirthday, setActiveBirthday] = useState(null);
  const [activeSocialEvent, setActiveSocialEvent] = useState(null);
  const birthdayTriggerRef = useRef(null);
  const socialEventTriggerRef = useRef(null);
  const monthKey = calendarMonths[monthPosition];
  const [year, month] = monthKey.split("-").map(Number);
  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(monthStart);
  const leadingDays = monthStart.getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cellCount = Math.ceil((leadingDays + daysInMonth) / 7) * 7;
  const monthEvents = countdowns.filter(({ date }) => date.slice(0, 7) === monthKey);
  const monthBirthdays = birthdayEvents.filter(({ date }) => date.slice(0, 7) === monthKey);
  const monthSocialEvents = calendarArtEvents.filter(({ date }) => date.slice(0, 7) === monthKey);
  const announcements = monthlyAnnouncements[monthKey] || [];
  const meetingAnnouncements = monthlyMeetingAnnouncements[monthKey] || [];
  const announcementCount = announcements.length + meetingAnnouncements.length;
  const departmentResources = monthlyDepartmentResources[monthKey] || [];
  const isOctober2026 = monthKey === "2026-10";
  const meetingNotes = isOctober2026 ? [octoberMeetingNotes] : [];
  const [activeMeetingNotes, setActiveMeetingNotes] = useState(null);

  function moveMonth(direction) {
    setActiveBirthday(null);
    setActiveSocialEvent(null);
    setMonthPosition((position) => Math.min(calendarMonths.length - 1, Math.max(0, position + direction)));
  }

  function openBirthday(birthday, trigger) {
    birthdayTriggerRef.current = trigger;
    setActiveBirthday(birthday);
  }

  function closeBirthday() {
    setActiveBirthday(null);
    requestAnimationFrame(() => birthdayTriggerRef.current?.focus({ preventScroll: true }));
  }

  function openSocialEvent(event, trigger) {
    socialEventTriggerRef.current = trigger;
    setActiveSocialEvent(event);
  }

  function closeSocialEvent() {
    setActiveSocialEvent(null);
    requestAnimationFrame(() => socialEventTriggerRef.current?.focus({ preventScroll: true }));
  }

  function handleCalendarKeyDown(event) {
    if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "ArrowLeft") moveMonth(-1);
    if (event.key === "ArrowRight") moveMonth(1);
    if (event.key === "Home") setMonthPosition(0);
    if (event.key === "End") setMonthPosition(calendarMonths.length - 1);
  }

  const resourcesFirst = monthKey === "2026-12";
  const resources = (
    <section className="department-resources" aria-labelledby={`department-resources-${monthKey}`}>
      <header className="department-resources-header">
        <span>Reference library</span>
        <h3 id={`department-resources-${monthKey}`}>Department meeting resources</h3>
        <small>{monthLabel}</small>
      </header>
      {meetingNotes.map((notes) => <MeetingNotesCard notes={notes} onOpen={() => setActiveMeetingNotes(notes)} key={notes.id} />)}
      {departmentResources.length > 0 ? (
        <div className="department-resource-list">
          {departmentResources.map((resource) => (
            <article className="department-resource-entry" key={resource.id}>
              <button
                className="department-resource-card"
                data-calendar-resource={resource.id}
                type="button"
                onClick={() => setActiveResource(resource)}
                aria-label={`Open ${resource.title} presentation, ${resource.slideTitles.length} slides`}
              >
                <span className="department-resource-cover">
                  <img src={`${import.meta.env.BASE_URL}${resource.assetPath}/slide-01.webp`} alt="" />
                  <i aria-hidden="true">View deck</i>
                </span>
                <span className="department-resource-copy">
                  <small>Presentation · {resource.slideTitles.length} slides</small>
                  <strong>{resource.title}</strong>
                  <span>{resource.description}</span>
                </span>
                <b aria-hidden="true">Open →</b>
              </button>
              {resource.companionVideo && <div dangerouslySetInnerHTML={{ __html: fourHabitsVideoMarkup(resource.companionVideo) }} />}
            </article>
          ))}
        </div>
      ) : meetingNotes.length ? null : (
        <p className="department-resources-empty">No department meeting resources for this month.</p>
      )}
    </section>
  );

  return (
    <section className="year-calendar" aria-labelledby="calendar-title" tabIndex="0" onKeyDown={handleCalendarKeyDown}>
      <h2 id="calendar-title" className="sr-only">Calendar with monthly announcements and department meeting resources</h2>
      <CountdownTiles items={upcomingCountdowns} />
      <div className="calendar-main">
        <header className="calendar-header">
          <div className="calendar-controls" aria-label="Calendar month controls">
            <button type="button" onClick={() => moveMonth(-1)} disabled={monthPosition === 0} aria-label="Previous month">←</button>
            <strong aria-live="polite">{monthLabel}</strong>
            <button type="button" onClick={() => moveMonth(1)} disabled={monthPosition === calendarMonths.length - 1} aria-label="Next month">→</button>
          </div>
        </header>

        <div className="calendar-grid" role="grid" aria-label={monthLabel}>
          {weekdayLabels.map((weekday) => <span className="calendar-weekday" role="columnheader" key={weekday}>{weekday}</span>)}
          {Array.from({ length: cellCount }, (_, index) => {
          const day = index - leadingDays + 1;
          if (day < 1 || day > daysInMonth) return <span className="calendar-day calendar-day-empty" aria-hidden="true" key={`empty-${index}`} />;
          const date = `${monthKey}-${String(day).padStart(2, "0")}`;
          const events = monthEvents.filter((item) => item.date === date);
          const birthdays = monthBirthdays.filter((item) => item.date === date);
          const socials = monthSocialEvents.filter((item) => item.date === date);
          const isToday = date === todayDate;
          const dayDetails = [
            ...events.map((event) => event.label),
            ...socials.map((event) => event.label),
            ...birthdays.map((birthday) => `${birthday.name} birthday`),
          ];
          return (
            <div className={`calendar-day${isToday ? " is-today" : ""}${events.length ? " has-event" : ""}${socials.length ? " has-social-event" : ""}${birthdays.length ? " has-birthday" : ""}`} role="gridcell" aria-current={isToday ? "date" : undefined} aria-label={`${monthLabel} ${day}${dayDetails.length ? `: ${dayDetails.join(", ")}` : ""}`} key={date}>
              <time dateTime={date}>{day}</time>
              {isToday && <span className="calendar-today-label">Today</span>}
              {birthdays.length > 0 && (
                <span className="calendar-birthday-cluster">
                  {birthdays.map((birthday, birthdayIndex) => {
                    const tooltipId = `birthday-${date}-${birthdayIndex}`;
                    return (
                      <button
                        className="birthday-marker"
                        type="button"
                        aria-label={`Happy Birthday, ${birthday.name}!`}
                        aria-describedby={tooltipId}
                        aria-haspopup="dialog"
                        aria-expanded={activeBirthday?.name === birthday.name && activeBirthday?.date === birthday.date}
                        aria-controls="birthday-celebration-dialog"
                        onClick={(event) => openBirthday(birthday, event.currentTarget)}
                        key={birthday.name}
                      >
                        <BirthdayCupcakeIcon />
                        <CalendarPreview className="birthday-tooltip" id={tooltipId} placement="below">
                          <img src={`${import.meta.env.BASE_URL}portraits/${birthday.photo}`} alt="" loading="lazy" />
                          <span>
                            <small>Celebrate a colleague</small>
                            <strong>Happy Birthday, {birthday.name}!</strong>
                          </span>
                        </CalendarPreview>
                      </button>
                    );
                  })}
                </span>
              )}
              {socials.length > 0 && (
                <span className="calendar-social-cluster">
                  {socials.map((event, eventIndex) => {
                    const tooltipId = `social-event-${date}-${eventIndex}`;
                    return (
                      <button
                        className={`calendar-art-marker ${event.marker === "star" ? "calendar-clinical-marker" : "calendar-social-marker"}`}
                        type="button"
                        data-calendar-art-event={event.id}
                        aria-label={[event.label, event.displayDate, event.venue].filter(Boolean).join(", ")}
                        aria-describedby={tooltipId}
                        aria-haspopup="dialog"
                        aria-expanded={activeSocialEvent?.label === event.label && activeSocialEvent?.date === event.date}
                        aria-controls="social-event-dialog"
                        onClick={(clickEvent) => openSocialEvent(event, clickEvent.currentTarget)}
                        key={event.label}
                      >
                        {event.marker === "star" ? <ClinicalDayStarIcon /> : event.marker === "meal" ? <MealIcon /> : event.marker === "tree" ? <HolidayTreeIcon /> : <CocktailIcon />}
                        <CalendarPreview className="calendar-social-tooltip" id={tooltipId} placement="above">
                          <img className={event.marker === "star" ? "clinical-day-art" : event.poster ? "calendar-portrait-poster" : undefined} src={`${import.meta.env.BASE_URL}${event.image}`} alt="" loading="lazy" style={event.imageAspectRatio ? { aspectRatio: event.imageAspectRatio } : undefined} />
                          <span>
                            {event.eyebrow && <small>{event.eyebrow}</small>}
                            <strong>{event.label}</strong>
                            <time dateTime={event.startDateTime || event.date}>{event.displayDate}</time>
                            {event.venue && <em>{event.venue}</em>}
                          </span>
                        </CalendarPreview>
                      </button>
                    );
                  })}
                </span>
              )}
              {events.map((event, eventIndex) => {
                const tooltipId = `calendar-event-${date}-${eventIndex}`;
                return (
                  <span
                    className={`calendar-event-marker tone-${event.tone || "blue"}${event.updateNote ? " has-deadline-update" : ""}`}
                    tabIndex="0"
                    aria-label={`${event.label}, ${event.displayDate.replace(" · confirmed", "")}${event.updateNote ? `, ${event.updateNote}` : ""}`}
                    aria-describedby={tooltipId}
                    key={event.label}
                  >
                    <span className="calendar-event-label">{event.label}</span>
                    <CalendarPreview className="calendar-event-tooltip" id={tooltipId} placement="below">
                      <strong>{event.label}</strong>
                      <small>{event.displayDate.replace(" · confirmed", "")}</small>
                      {event.updateNote && <span className="deadline-update-note">{event.updateNote}</span>}
                    </CalendarPreview>
                  </span>
                );
              })}
            </div>
          );
          })}
        </div>
      </div>

      <div className="calendar-sidebar">
        <aside className="calendar-announcements" aria-label={`Announcements and department meeting resources for ${monthLabel}`}>
          {resourcesFirst && resources}
          <header className="calendar-announcements-header">
            <span>Bulletin</span>
            <h2>Announcements</h2>
            <small>{isOctober2026 ? "October meeting updates" : announcementCount ? `${announcementCount} ${announcementCount === 1 ? "item" : "items"}` : meetingNotes.length ? "Meeting notes available" : "All clear"}</small>
          </header>
          {meetingAnnouncements.length > 0 && (
            <ul id="department-meeting-announcements" className="meeting-announcements" aria-label="Department meeting announcements">
              {meetingAnnouncements.map(({ id, title, presenter, details }) => (
                <li id={id} key={id || title}>
                  <strong>{title}</strong> ({presenter})
                  {details}
                </li>
              ))}
            </ul>
          )}
          {announcements.length > 0 ? (
            <div className="announcement-list">
              {announcements.map((announcement) => (
                <article className={`announcement-card tone-${announcement.tone}`} key={announcement.label}>
                  <time className="announcement-date" dateTime={announcement.date}>
                    <span>{announcement.month}</span>
                    <strong>{announcement.day}</strong>
                  </time>
                  <div>
                    <small>{announcement.kind}</small>
                    <h3>{announcement.label}</h3>
                    <time dateTime={announcement.date}>{announcement.displayDate}</time>
                  </div>
                </article>
              ))}
            </div>
          ) : !announcementCount && !meetingNotes.length && (
            <p className="announcements-empty">No announcements for this month.</p>
          )}

          {isOctober2026 && <AclsAnnouncement />}
          {!resourcesFirst && resources}
        </aside>
      </div>

      <MeetingNotesDialog notes={activeMeetingNotes} onClose={() => setActiveMeetingNotes(null)} />
      <PresentationViewer resource={activeResource} onClose={() => setActiveResource(null)} />
      <BirthdayDialog birthday={activeBirthday} onClose={closeBirthday} />
      <SocialEventDialog event={activeSocialEvent} onClose={closeSocialEvent} />
    </section>
  );
}

function usePacificToday() {
  const [today, setToday] = useState(pacificToday);

  useEffect(() => {
    const refreshToday = () => setToday(pacificToday());
    const timer = window.setInterval(refreshToday, 60_000);
    window.addEventListener("focus", refreshToday);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshToday);
    };
  }, []);

  return today;
}

function CompanionLinks() {
  return (
      <nav className="header-companions" aria-label="Companion sites">
        {companionSites.map((site) => (
          <a className="chicklet" href={site.href} target="_blank" rel="noreferrer" aria-label={`${site.label}: ${site.description} Opens in a new tab.`} key={site.id}>
            <span className="chicklet-icon" aria-hidden="true"><ConjunctionIcon /></span>
            <span className="chicklet-label" aria-hidden="true"><strong>{site.label}</strong><small>{site.caption} ↗</small></span>
          </a>
        ))}
      </nav>
  );
}

function HomePage({ initialMonth, today }) {
  const upcomingCountdowns = countdowns
    .map((item) => ({ ...item, days: daysUntil(item.date, today) }))
    .filter(({ days }) => days > 0);

  return (
    <main className="home-page" id="home-panel" role="tabpanel" aria-labelledby="home-tab">
      <DepartmentCalendar key={initialMonth} upcomingCountdowns={upcomingCountdowns} today={today} initialMonth={initialMonth} />
    </main>
  );
}

function ChangeLogPage({ onClose, onOpenSection }) {
  return (
    <main className="change-log-page" aria-labelledby="change-log-title">
      <header className="change-log-hero">
        <a
          href="./"
          onClick={(event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            onClose();
          }}
        >
          <span aria-hidden="true">←</span> Back to Calendar
        </a>
        <span>DSA GI Resources · Practice updates</span>
        <h1 id="change-log-title">What's New</h1>
        <p>Clinical guidance, workflow changes, and new practice references—newest first. Dates indicate when this reference was updated.</p>
      </header>

      <section className="change-log-timeline" aria-label="Chronological practice updates">
        {changeLogEntries.map((entry) => (
            <article className="change-log-entry" data-update-entry={entry.id} key={entry.id}>
              <header>
                <time dateTime={entry.date}>{new Date(`${entry.date}T12:00:00`).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}</time>
                <h2>{entry.title}</h2>
              </header>
              <ul>{entry.changes.map((change, index) => <li key={change}>
                <p className="change-log-copy">{change}</p>
                <div className="change-log-section-links">{entry.targets[index].map((key) => <a
                  href={destinationHref(key)} data-update-link={`${entry.id}:${index}:${key}`}
                  onClick={(event) => onOpenSection(key, event)} key={key}
                >{updateDestinations[key].label}<span aria-hidden="true"> →</span></a>)}</div>
              </li>)}</ul>
            </article>
        ))}
      </section>
    </main>
  );
}

const orientationSectionNames = [
  "Schedules:",
  "Communication:",
  "Management Staff/PAs:",
  "Helpful Phone Numbers:",
  "Specialized GI Services:",
  "Clinic",
  "Procedures",
  "Choosing Wisely",
  "E-consult and E2K Orders",
  "Outpatient OR case booking workflow",
  "Procedure Ergonomics",
  "MA-MD Partnership",
];

const orientationSectionMeta = [
  { short: "Schedules", descriptor: "Call, vacation and meetings", tone: "blue" },
  { short: "Communication", descriptor: "Approved channels", tone: "aqua" },
  { short: "People", descriptor: "Management staff and PAs", sensitive: true, tone: "pink" },
  { short: "Contacts", descriptor: "Phone and voicemail directory", sensitive: true, tone: "coral" },
  { short: "Referrals", key: "Services", descriptor: "Regional capabilities and referrals", tone: "teal" },
  { short: "Clinic", descriptor: "Visits, referrals and follow-up", tone: "blue" },
  { short: "Procedures", descriptor: "Appointment types and documentation", tone: "gold" },
  { short: "Choosing Wisely", descriptor: "CRC surveillance graduation", tone: "sage" },
  { short: "Orders", descriptor: "E-consult and E2K", tone: "aqua" },
  { short: "OR workflow", descriptor: "Outpatient case booking", tone: "coral" },
  { short: "Ergonomics", descriptor: "Slides and early-career evaluation", tone: "teal" },
  { short: "MA-MD", descriptor: "Partnership playbook", tone: "pink" },
];

function sectionId(label) {
  return `orientation-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
}

const siteGroupDetails = {
  wcr: { code: "WCR", name: "Walnut Creek" },
  drv: { code: "DRV", name: "Deer Valley" },
  dublin: { code: "DUB", name: "Dublin" },
  departmentwide: { code: "DSA", name: "Departmentwide & regional" },
};

const communicationPools = [
  { pool: "P WCR GI APPT", purpose: "Urgent procedure scheduling requests and cancellation of ICU/ER bedside EGD case requests created for consent" },
  { pool: "P WCR GI MA", purpose: "Walnut Creek MA inbox" },
  { pool: "P DRV GI MA", purpose: "Deer Valley MA inbox" },
  { pool: "P WCR GI ADV", purpose: "Walnut Creek GI Advice RN" },
  { pool: "P NCAL IBD PHARM", purpose: "Regional IBD pharmacy referrals" },
  { pool: "P NCAL PHARMMASLD", purpose: "MASH pharmacotherapy referrals" },
  { pool: "P NCAL REG THERAPY PLAN", purpose: "Biologic infusion-order renewals" },
  { pool: "P WCR INF RN", purpose: "Walnut Creek infusion RN inbox", referenceOnly: true },
  { pool: "P DRV ONC RN", purpose: "Deer Valley infusion/oncology RN inbox", referenceOnly: true },
  { pool: "P DUB INF RN", purpose: "Dublin infusion RN inbox", referenceOnly: true },
];

const communicationEmailDetails = {
  "dsagimdtimeoffrequests@kp.org": {
    label: "Physician schedule & time-off requests",
    purpose: "Centralized requests outside the annual vacation draft",
  },
  "dsagimds@kp.org": {
    label: "DSA GI MDs group email",
    purpose: "Departmentwide physician group email",
  },
};

const outsideReferralGroups = [
  {
    id: "kp-transplant",
    eyebrow: "KP Transplant Coordinators",
    title: "Alphabet-based referral routing",
    phone: { label: "510-625-2923", value: "5106252923", qualifier: "Coordinator line" },
    contacts: [
      { name: "Kristina Beloso, RN", routes: ["NCAL · A, B, C, G, I", "KPNW · A–L"] },
      { name: "Melissa Kwan, RN", routes: ["NCAL · D, E, F, H, J, L, Q", "KPWA · J–Z"] },
      { name: "Rezelda Reyes, RN", routes: ["NCAL · K, M, N, O, P, W, U, X", "KPNW · M–Z"] },
      { name: "Mac Castro-Castillo, RN", routes: ["NCAL · R, S, T, V, Y, Z", "KPWA · A–I"] },
      {
        name: "Linda Le, RN",
        note: "Part-time · all Mayo Clinic Arizona referrals",
        routes: ["Tue / Thu · 8:00–4:30", "Wed · 8:00–12:00"],
      },
    ],
  },
  {
    id: "ucsf-hepatology",
    eyebrow: "UCSF Hepatology & Liver Transplant Clinic",
    title: "Clinic contacts",
    phone: { label: "415-353-1888", value: "4153531888", qualifier: "Primary · try first" },
    contacts: [
      { name: "Secondary", routes: ["415-353-2318 · option 5", "415-353-7773"], phones: ["4153532318", "4153537773"] },
      { name: "New patient coordinator", note: "Helen", routes: ["415-353-8003"], phones: ["4153538003"] },
      { name: "Fax", routes: ["415-353-8003"] },
    ],
  },
];

const skillsDayVideo = {
  title: "DSA GI Skills Day 2025",
  embedUrl: "https://www.youtube-nocookie.com/embed/WYdP1js9NPk?rel=0",
  watchUrl: "https://youtu.be/WYdP1js9NPk",
  duration: "50:33",
  chapters: [
    { time: "0:05", seconds: 5, title: "Variceal banding" },
    { time: "8:57", seconds: 537, title: "Balloon dilation" },
    { time: "15:30", seconds: 930, title: "Savary dilation" },
    { time: "26:37", seconds: 1597, title: "Swimmer's Position for Colonoscopy" },
    { time: "27:15", seconds: 1635, title: "Clipping" },
    { time: "31:02", seconds: 1862, title: "Endoloop" },
    { time: "33:13", seconds: 1993, title: "ERBE Principles" },
    { time: "35:22", seconds: 2122, title: "Spyglass (cholangioscopy)" },
    { time: "46:56", seconds: 2816, title: "Trapezoid basket" },
  ],
};

function createSkillsDayFoldout(doc) {
  const skillsDay = doc.createElement("details");
  skillsDay.className = "orientation-site-group orientation-skills-day";
  const chapterLinks = skillsDayVideo.chapters.map((chapter) => `
    <li class="skills-day-chapter">
      <a
        href="${skillsDayVideo.watchUrl}?t=${chapter.seconds}s"
        target="_blank"
        rel="noreferrer"
        data-skills-day-start="${chapter.seconds}"
        data-skills-day-title="${chapter.title}"
        aria-controls="skills-day-player"
      >
        <span>${chapter.time}</span>
        <strong>${chapter.title}</strong>
        <i aria-hidden="true">\u25b6</i>
      </a>
    </li>
  `).join("");
  skillsDay.innerHTML = `
    <summary>
      <span>PLAY</span>
      <div><h3>Skills Day</h3><small>Watch the team training session</small></div>
      <i aria-hidden="true"></i>
    </summary>
    <div class="skills-day-body">
      <div class="skills-day-media">
        <div class="skills-day-video">
          <iframe
            id="skills-day-player"
            src="${skillsDayVideo.embedUrl}"
            title="${skillsDayVideo.title}"
            loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
          ></iframe>
        </div>
        <div class="skills-day-caption">
          <div><span>Training library</span><strong>${skillsDayVideo.title}</strong></div>
          <a href="${skillsDayVideo.watchUrl}" target="_blank" rel="noreferrer">Open on YouTube</a>
        </div>
      </div>
      <nav class="skills-day-chapters" aria-label="Skills Day video chapters">
        <header>
          <div><span>Chapter index</span><strong>Jump straight to a skill</strong></div>
          <small>${skillsDayVideo.chapters.length} chapters · ${skillsDayVideo.duration}</small>
        </header>
        <ol>${chapterLinks}</ol>
        <p class="skills-day-now-playing" aria-live="polite">Select a chapter to play it here.</p>
      </nav>
    </div>
  `;
  return skillsDay;
}

function emphasizeLeadingLabel(paragraph, doc) {
  const firstContentNode = Array.from(paragraph.childNodes).find((node) => node.textContent.trim());
  if (firstContentNode?.nodeType === Node.ELEMENT_NODE && firstContentNode.matches("strong, b")) return;

  const match = paragraph.textContent.match(/^\s*([^:\n]{1,90}):(?=\s|$)/);
  if (!match) return;

  const range = doc.createRange();
  range.setStart(paragraph, 0);
  let remaining = match[0].length;
  const walker = doc.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
  let textNode = walker.nextNode();

  while (textNode) {
    if (remaining <= textNode.data.length) {
      range.setEnd(textNode, remaining);
      const label = doc.createElement("strong");
      label.className = "orientation-inline-label";
      label.append(range.extractContents());
      range.insertNode(label);
      return;
    }
    remaining -= textNode.data.length;
    textNode = walker.nextNode();
  }
}

function normalizeListItemLines(container, doc) {
  container.querySelectorAll("li > p:first-child").forEach((paragraph) => {
    const line = doc.createElement("span");
    line.className = "orientation-list-line";
    while (paragraph.firstChild) line.append(paragraph.firstChild);
    paragraph.replaceWith(line);
  });
}

function siteBucket(text) {
  const normalized = text.toUpperCase();
  if (normalized.includes("DUBLIN") || /\bDUB\b/.test(normalized)) return "dublin";
  if (normalized.includes("WALNUT CREEK") || /\bWCR\b/.test(normalized)) return "wcr";
  if (normalized.includes("DEER VALLEY") || /\bDRV\b/.test(normalized)) return "drv";
  return "departmentwide";
}

function groupDirectoryBySite(container, doc, sectionShort) {
  if (!["People", "Contacts"].includes(sectionShort)) return;
  const sourceList = Array.from(container.children).find((node) => node.matches("ul"));
  if (!sourceList) return;
  const supplementalNodes = sectionShort === "Contacts"
    ? Array.from(container.children).filter((node) => node !== sourceList)
    : [];

  const buckets = new Map();
  Array.from(sourceList.children).forEach((item) => {
    const bucket = siteBucket(item.textContent);
    if (!buckets.has(bucket)) buckets.set(bucket, []);
    buckets.get(bucket).push(item);
  });

  const groupGrid = doc.createElement("div");
  groupGrid.className = "orientation-group-grid";
  ["wcr", "drv", "dublin", "departmentwide"].forEach((key) => {
    const items = buckets.get(key);
    if (!items?.length) return;

    const details = siteGroupDetails[key];
    const group = doc.createElement("details");
    group.className = `orientation-site-group site-group-${key}`;
    group.innerHTML = `
      <summary>
        <span>${details.code}</span>
        <div><h3>${details.name}</h3><small>${sectionShort === "People" ? "Roles, leadership and access" : "Direct lines and operational contacts"}</small></div>
        <i aria-hidden="true"></i>
      </summary>
    `;
    const list = doc.createElement("ul");
    list.className = "orientation-site-list";
    items.forEach((item) => list.append(item));
    group.append(list);
    groupGrid.append(group);
  });

  if (sectionShort === "Contacts" && supplementalNodes.length) {
    container.replaceChildren(
      createTopicFoldout(doc, {
        code: "LINK",
        title: "Directory Access",
        description: "KPATHS access requirements",
        className: "topic-contact-directory",
        nodes: supplementalNodes,
      }),
      groupGrid,
    );
  } else {
    sourceList.replaceWith(groupGrid);
  }
}

function createCommunicationFoldout(doc, { code, title, description, className }) {
  const foldout = doc.createElement("details");
  foldout.className = `orientation-site-group orientation-communication-group ${className}`;
  foldout.innerHTML = `
    <summary>
      <span>${code}</span>
      <div><h3>${title}</h3><small>${description}</small></div>
      <i aria-hidden="true"></i>
    </summary>
  `;
  return foldout;
}

function groupCommunicationContent(container, doc, sectionShort) {
  if (sectionShort !== "Communication") return;

  const addresses = Array.from(doc.querySelectorAll('a[href^="mailto:"]'))
    .map((link) => link.getAttribute("href").replace(/^mailto:/i, "").trim())
    .filter((address, index, all) => address && all.indexOf(address) === index);
  const emailRows = addresses.map((address) => {
    const details = communicationEmailDetails[address] ?? {
      label: address,
      purpose: "Email address listed in the Field Guide",
    };
    return `
      <tr>
        <td><strong>${details.label}</strong><a href="mailto:${address}">${address}</a></td>
        <td>${details.purpose}</td>
        <td>
          <button type="button" class="pool-copy-button email-copy-button" data-copy-value="${address}" aria-label="Copy ${address} to clipboard">
            <span aria-hidden="true"></span><strong class="copy-button-label">Copy</strong>
          </button>
        </td>
      </tr>
    `;
  }).join("");

  const emailDirectory = createCommunicationFoldout(doc, {
    code: "MAIL",
    title: "Email Directory",
    description: "Every mailbox listed in the Field Guide",
    className: "orientation-email-directory",
  });
  const emailBody = doc.createElement("div");
  emailBody.className = "communication-accordion-body email-directory-body";
  emailBody.innerHTML = `
    <p class="communication-privacy-note"><strong>Outlook:</strong> Put <code>(PHI)</code> in the subject line whenever patient information is included.</p>
    <table>
      <thead><tr><th scope="col">Email</th><th scope="col">Use</th><th scope="col"><span class="sr-only">Copy address</span></th></tr></thead>
      <tbody>${emailRows}</tbody>
    </table>
    <p class="copy-status sr-only" aria-live="polite"></p>
  `;
  emailDirectory.append(emailBody);

  const secureChannels = createCommunicationFoldout(doc, {
    code: "CHAT",
    title: "Secure Channels",
    description: "Approved clinical communication options",
    className: "orientation-secure-channels",
  });
  const channelBody = doc.createElement("div");
  channelBody.className = "communication-accordion-body secure-channels-body";
  Array.from(container.children)
    .filter((node) => !node.querySelector('a[href^="mailto:"]') && !/^Outlook:/i.test(node.textContent.trim()))
    .forEach((node) => channelBody.append(node));
  channelBody.querySelectorAll("ol, ul").forEach((list) => list.classList.add("orientation-list-grid"));
  secureChannels.append(channelBody);

  container.replaceChildren(emailDirectory, secureChannels);
}

function addPoolParty(container, doc, sectionShort) {
  if (sectionShort !== "Communication") return;

  const rows = communicationPools.map(({ pool, purpose, referenceOnly }) => `
    <tr${referenceOnly ? ' class="pool-reference-only"' : ""}>
      <td><code>${pool}</code></td>
      <td>${purpose}${referenceOnly ? '<small>Reference only</small>' : ""}</td>
      <td>
        <button type="button" class="pool-copy-button" data-copy-value="${pool}" aria-label="Copy ${pool} to clipboard">
          <span aria-hidden="true"></span><strong class="copy-button-label">Copy</strong>
        </button>
      </td>
    </tr>
  `).join("");

  const poolParty = doc.createElement("details");
  poolParty.className = "orientation-site-group orientation-pool-party";
  poolParty.innerHTML = `
    <summary>
      <span>POOL</span>
      <div><h3>Pool Party</h3><small>Copy-ready Health Connect destinations</small></div>
      <i aria-hidden="true"></i>
    </summary>
    <div class="pool-party-body">
      <table>
        <thead><tr><th scope="col">Pool</th><th scope="col">Purpose</th><th scope="col"><span class="sr-only">Copy address</span></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <aside><strong>Infusion note</strong> The three infusion RN destinations are retained for reference; the Field Guide says routine infusion requests no longer need to be routed to them.</aside>
      <p class="copy-status sr-only" aria-live="polite"></p>
    </div>
  `;
  container.append(poolParty);
}

function decorateTopicBody(body) {
  Array.from(body.children).forEach((node) => {
    if (node.matches("ol, ul")) node.classList.add("orientation-list-grid");
    if (node.matches("blockquote")) node.classList.add("orientation-callout");
    if (!node.matches("p")) return;
    const onlyStrong = node.children.length === 1 && node.firstElementChild?.tagName === "STRONG";
    node.classList.add(onlyStrong ? "orientation-subheading" : "orientation-prose-block");
    if (node.querySelector("em")) node.classList.add("orientation-callout");
  });
}

function createTopicFoldout(doc, { code, title, description, className = "", nodes = [], bodyClass = "" }) {
  const foldout = doc.createElement("details");
  foldout.className = `orientation-site-group orientation-topic-group ${className}`.trim();
  foldout.innerHTML = `
    <summary>
      <span>${code}</span>
      <div><h3>${title}</h3><small>${description}</small></div>
      <i aria-hidden="true"></i>
    </summary>
  `;
  const body = doc.createElement("div");
  body.className = `orientation-topic-body ${bodyClass}`.trim();
  nodes.forEach((node) => body.append(node));
  decorateTopicBody(body);
  foldout.append(body);
  return foldout;
}

function createOutsideReferralFoldout(doc) {
  const grid = doc.createElement("div");
  grid.className = "outside-referrals-grid";

  outsideReferralGroups.forEach((group) => {
    const card = doc.createElement("section");
    card.className = `outside-referral-card outside-referral-${group.id}`;
    card.setAttribute("aria-labelledby", `outside-referral-${group.id}-title`);

    const header = doc.createElement("header");
    const heading = doc.createElement("div");
    const eyebrow = doc.createElement("p");
    eyebrow.className = "outside-referral-eyebrow";
    eyebrow.textContent = group.eyebrow;
    const title = doc.createElement("h4");
    title.id = `outside-referral-${group.id}-title`;
    title.textContent = group.title;
    heading.append(eyebrow, title);

    const phone = doc.createElement("a");
    phone.className = "outside-referral-primary-phone";
    phone.href = `tel:${group.phone.value}`;
    phone.setAttribute("aria-label", `${group.phone.qualifier}: ${group.phone.label}`);
    const phoneQualifier = doc.createElement("small");
    phoneQualifier.textContent = group.phone.qualifier;
    const phoneNumber = doc.createElement("strong");
    phoneNumber.textContent = group.phone.label;
    phone.append(phoneQualifier, phoneNumber);
    header.append(heading, phone);
    card.append(header);

    const contacts = doc.createElement("ul");
    contacts.className = "outside-referral-contact-list";
    group.contacts.forEach((contact) => {
      const item = doc.createElement("li");
      item.className = "outside-referral-contact";
      const identity = doc.createElement("div");
      const name = doc.createElement("strong");
      name.textContent = contact.name;
      identity.append(name);
      if (contact.note) {
        const note = doc.createElement("small");
        note.textContent = contact.note;
        identity.append(note);
      }
      const routes = doc.createElement("div");
      routes.className = "outside-referral-routes";
      contact.routes.forEach((route, index) => {
        const value = doc.createElement(contact.phones?.[index] ? "a" : "span");
        value.textContent = route;
        if (contact.phones?.[index]) value.href = `tel:${contact.phones[index]}`;
        routes.append(value);
      });
      item.append(identity, routes);
      contacts.append(item);
    });
    card.append(contacts);
    grid.append(card);
  });

  const source = doc.createElement("footer");
  source.className = "outside-referral-source";
  source.textContent = "Source: Suk Seo · October 2026";

  return createTopicFoldout(doc, {
    code: "OUT",
    title: "Outside KP Referrals",
    description: "Transplant coordinator routing and external hepatology contacts",
    className: "topic-services-outside",
    bodyClass: "outside-referrals-body",
    nodes: [grid, source],
  });
}

function listWithItems(doc, sourceList, items) {
  const list = doc.createElement(sourceList.tagName.toLowerCase());
  Array.from(sourceList.attributes).forEach((attribute) => list.setAttribute(attribute.name, attribute.value));
  items.forEach((item) => list.append(item));
  return list;
}

function nestedListFromItem(item) {
  return item.querySelector(":scope > ol, :scope > ul");
}

function groupSchedules(container, doc, sectionShort) {
  if (sectionShort !== "Schedules") return;
  const sourceList = container.querySelector(":scope > ol, :scope > ul");
  const items = sourceList ? Array.from(sourceList.children) : [];
  if (items.length < 4) return;
  container.replaceChildren(
    createTopicFoldout(doc, {
      code: "CALL",
      title: "Call Schedule",
      description: "Weekday, weekend, ERCP and backup coverage",
      className: "topic-schedule-call",
      nodes: [nestedListFromItem(items[0]) || listWithItems(doc, sourceList, items.slice(0, 1))],
    }),
    createTopicFoldout(doc, {
      code: "PTO",
      title: "Scheduling & Time Off",
      description: "Lightning Bolt, vacation draft and request mailbox",
      className: "topic-schedule-timeoff",
      nodes: [listWithItems(doc, sourceList, items.slice(1, 3))],
    }),
    createTopicFoldout(doc, {
      code: "MEET",
      title: "Department Meetings",
      description: "Recurring GI physician meeting cadence",
      className: "topic-schedule-meetings",
      nodes: [nestedListFromItem(items[3]) || listWithItems(doc, sourceList, items.slice(3))],
    }),
  );
}

function findNodeIndex(nodes, pattern) {
  return nodes.findIndex((node) => pattern.test(node.textContent.trim()));
}

function createPathWorkflow(doc) {
  const template = doc.createElement("template");
  template.innerHTML = pathWorkflowSource;
  template.content.querySelectorAll("[data-workflow-src]").forEach((image) => {
    image.src = `${import.meta.env.BASE_URL}${image.dataset.workflowSrc}`;
  });
  const workflow = template.content.firstElementChild;
  workflow.querySelectorAll("li").forEach((item) => {
    const line = doc.createElement("span");
    line.className = "orientation-list-line";
    while (item.firstChild) line.append(item.firstChild);
    item.append(line);
    emphasizeLeadingLabel(line, doc);
  });
  workflow.querySelectorAll("p").forEach((paragraph) => emphasizeLeadingLabel(paragraph, doc));
  return workflow;
}

function groupStandardSections(container, doc, sectionShort) {
  const nodes = Array.from(container.children);
  if (!nodes.length) return;

  if (sectionShort === "Services") {
    const specialists = findNodeIndex(nodes, /^GI Subspecialists within our Department:/i);
    if (specialists < 0) return;
    container.replaceChildren(
      createTopicFoldout(doc, {
        code: "MAP",
        title: "Regional Services & Referrals",
        description: "Procedure locations, referral routes and conferences",
        className: "topic-services-regional",
        nodes: nodes.slice(0, specialists),
      }),
      createTopicFoldout(doc, {
        code: "WHO",
        title: "DSA GI Subspecialists",
        description: "Department experts by clinical focus",
        className: "topic-services-specialists",
        nodes: nodes.slice(specialists + 1),
      }),
      createOutsideReferralFoldout(doc),
    );
    return;
  }

  if (sectionShort === "Clinic") {
    const secondOpinions = findNodeIndex(nodes, /opinions:$/i);
    const physicianAssistants = findNodeIndex(nodes, /^Physician Assistants \(PAs\):/i);
    if (secondOpinions < 0 || physicianAssistants < 0) return;
    container.replaceChildren(
      createTopicFoldout(doc, {
        code: "CARE",
        title: "Patient communication: The Four Habits",
        description: "Habit Zero and the Four Habits · Watch 3:39",
        className: "topic-clinic-communication",
        nodes: Array.from(doc.createRange().createContextualFragment(fourHabitsVideoMarkup()).childNodes),
      }),
      createTopicFoldout(doc, {
        code: "VISIT",
        title: "Appointments & Access",
        description: "Visit types, direct booking and follow-up",
        className: "topic-clinic-appointments",
        nodes: nodes.slice(0, secondOpinions),
      }),
      createTopicFoldout(doc, {
        code: "2ND",
        title: "Second Opinions",
        description: "Department and regional review pathways",
        className: "topic-clinic-opinions",
        nodes: nodes.slice(secondOpinions + 1, physicianAssistants),
      }),
      createTopicFoldout(doc, {
        code: "PA",
        title: "Physician Assistants",
        description: "Team members, hours and responsibilities",
        className: "topic-clinic-pas",
        nodes: nodes.slice(physicianAssistants + 1),
      }),
    );
    return;
  }

  if (sectionShort === "Orders") {
    container.replaceChildren(createTopicFoldout(doc, {
      code: "E2K",
      title: "Orders & E-consults",
      description: "Radiology, diagnostics, labs and infusion orders",
      className: "topic-orders",
      nodes,
    }));
    return;
  }

  if (sectionShort === "OR workflow") {
    container.replaceChildren(createTopicFoldout(doc, {
      code: "OR",
      title: "Case Booking Workflow",
      description: "From case request through patient confirmation",
      className: "topic-or-workflow",
      nodes,
    }));
    return;
  }

  if (sectionShort === "Ergonomics") {
    const resource = ergonomicsPresentation;
    const presentationCard = doc.createRange().createContextualFragment(`
      <button class="department-resource-card ergonomics-resource-card" type="button"
        data-presentation-resource="${resource.id}" aria-haspopup="dialog"
        aria-label="Open ${resource.title} presentation, ${resource.slideTitles.length} slides">
        <span class="department-resource-cover">
          <img src="${import.meta.env.BASE_URL}${resource.assetPath}/slide-01.webp" alt="" loading="lazy" />
          <i aria-hidden="true">View deck</i>
        </span>
        <span class="department-resource-copy">
          <small>Presentation · ${resource.slideTitles.length} slides · Jenise Leichenger</small>
          <strong>${resource.title}</strong>
          <span>${resource.description}</span>
        </span>
        <b aria-hidden="true">Open →</b>
      </button>
    `);
    container.replaceChildren(
      createTopicFoldout(doc, {
        code: "LEARN",
        title: "Ergonomics presentation",
        description: "Posture, reach, wrist alignment and movement · 18 slides",
        className: "topic-ergonomics-presentation",
        nodes: Array.from(presentationCard.childNodes),
      }),
      createTopicFoldout(doc, {
        code: "ERGO",
        title: "Ergonomic Evaluation",
        description: "Early-career assessment and follow-up",
        className: "topic-ergonomics",
        nodes,
      }),
    );
    return;
  }

  if (sectionShort === "MA-MD") {
    const support = findNodeIndex(nodes, /^What can MA’s help me with\?/i);
    const conversions = findNodeIndex(nodes, /^Appt conversion rules:/i);
    const messaging = findNodeIndex(nodes, /^Ask MA’s to call patients/i);
    const expectations = findNodeIndex(nodes, /^MA Expectations for virtual clinic/i);
    if ([support, conversions, messaging, expectations].some((index) => index < 0)) return;
    container.replaceChildren(
      createTopicFoldout(doc, {
        code: "TEAM",
        title: "Program & MA Teams",
        description: "Purpose, project lead and site staffing",
        className: "topic-ma-team",
        nodes: nodes.slice(0, support),
      }),
      createTopicFoldout(doc, {
        code: "HELP",
        title: "How MAs Can Help",
        description: "Rooming, inbox work and administrative support",
        className: "topic-ma-support",
        nodes: nodes.slice(support, conversions),
      }),
      createTopicFoldout(doc, {
        code: "BOOK",
        title: "Conversions & Booking",
        description: "Appointment conversions, timing and urgent access",
        className: "topic-ma-booking",
        nodes: nodes.slice(conversions, messaging),
      }),
      createTopicFoldout(doc, {
        code: "NOTE",
        title: "Messages & Result Notes",
        description: "Patient outreach, pathology and QuikActions",
        className: "topic-ma-results",
        nodes: [...nodes.slice(messaging, expectations), createPathWorkflow(doc)],
      }),
      createTopicFoldout(doc, {
        code: "VIRT",
        title: "Virtual Clinic Expectations",
        description: "Check-ins, escalation and performance support",
        className: "topic-ma-virtual",
        nodes: nodes.slice(expectations),
      }),
    );
  }
}

function createProcedureFoldout(doc, { code, title, description, className, nodes }) {
  const foldout = doc.createElement("details");
  foldout.className = `orientation-site-group orientation-procedure-group ${className}`;
  foldout.innerHTML = `
    <summary>
      <span>${code}</span>
      <div><h3>${title}</h3><small>${description}</small></div>
      <i aria-hidden="true"></i>
    </summary>
  `;
  const body = doc.createElement("div");
  body.className = "orientation-procedure-body";
  nodes.forEach((node) => {
    if (node.matches("ol, ul")) node.classList.add("orientation-list-grid");
    if (node.matches("p")) {
      node.classList.add(node.querySelector("em") ? "orientation-callout" : "orientation-prose-block");
    }
    body.append(node);
  });
  foldout.append(body);
  return foldout;
}

function createErbeProcedureFoldout(doc) {
  const resource = monthlyDepartmentResources["2026-07"][0];
  const card = doc.createRange().createContextualFragment(`
    <button class="department-resource-card ergonomics-resource-card" type="button"
      data-presentation-resource="${resource.id}" aria-haspopup="dialog"
      aria-label="Open ${resource.title} presentation, ${resource.slideTitles.length} slides">
      <span class="department-resource-cover">
        <img src="${import.meta.env.BASE_URL}${resource.assetPath}/slide-01.webp" alt="" loading="lazy" />
        <i aria-hidden="true">View deck</i>
      </span>
      <span class="department-resource-copy">
        <small>Tom’s slides · July 2026 · ${resource.slideTitles.length} slides</small>
        <strong>${resource.title}</strong><span>${resource.description}</span>
      </span><b aria-hidden="true">Open →</b>
    </button>
  `);
  return createProcedureFoldout(doc, {
    code: "ERBE", title: resource.title,
    description: "Tom’s slides · Electrosurgery and upper-GI polypectomy",
    className: "procedure-group-erbe", nodes: Array.from(card.children),
  });
}

function addAdvancedAdenomaInfographic(container, doc, sectionShort) {
  if (sectionShort !== "Choosing Wisely") return;
  const decisions = container.querySelector(".cw-decision-section");
  if (!decisions) return;
  const figure = doc.createElement("figure");
  figure.className = "cw-adenoma-figure";
  figure.innerHTML = `
    <figcaption><strong>What is an advanced adenoma?</strong><span>Tap the illustration to enlarge</span></figcaption>
    <button type="button" data-workflow-image="advanced-adenoma-definition.png"
      data-image-title="Advanced adenoma · illustrated definition"
      aria-label="Enlarge advanced adenoma infographic">
      <img src="${import.meta.env.BASE_URL}advanced-adenoma-definition.png" width="1382" height="356" loading="lazy"
        alt="Advanced adenoma: a conventional adenoma with high-grade dysplasia, villous or tubulovillous histology, OR size ≥ 10 mm. High-grade dysplasia shows crowded, irregular nuclei and an intact basement membrane without invasion. Villous histology has fingerlike architecture. Simplified illustrations." />
      <span aria-hidden="true">Enlarge ↗</span>
    </button>`;
  decisions.append(figure);
}

function groupProcedures(container, doc, sectionShort) {
  if (sectionShort !== "Procedures") return;
  const nodes = Array.from(container.children);
  const firstListIndex = nodes.findIndex((node) => node.matches("ol, ul"));
  const documentationIndex = nodes.findIndex((node) => node.textContent.trim() === "Procedure documentation");
  if (firstListIndex < 0 || documentationIndex < 0) return;

  const groupGrid = doc.createElement("div");
  groupGrid.className = "orientation-procedure-grid";
  groupGrid.append(
    createProcedureFoldout(doc, {
      code: "TYPE",
      title: "Appointment types",
      description: "Procedure codes and scheduling categories",
      className: "procedure-group-types",
      nodes: nodes.slice(0, firstListIndex + 1),
    }),
    createProcedureFoldout(doc, {
      code: "FLOW",
      title: "Sedation & flex-sig routing",
      description: "Location, preparation and special-case guidance",
      className: "procedure-group-routing",
      nodes: nodes.slice(firstListIndex + 1, documentationIndex),
    }),
    createProcedureFoldout(doc, {
      code: "DOC",
      title: "Procedure documentation",
      description: "Bedside EGD orders and consent, assessment, SmartSets and pathology",
      className: "procedure-group-documentation",
      nodes: nodes.slice(documentationIndex + 1),
    }),
    createErbeProcedureFoldout(doc),
    createSkillsDayFoldout(doc),
  );
  container.replaceChildren(groupGrid);
}

function parseOrientationSource(source) {
  const doc = new DOMParser().parseFromString(source, "text/html");
  doc.querySelectorAll("img").forEach((image) => image.closest("p")?.remove());
  const children = Array.from(doc.body.children);
  const headingIndexes = orientationSectionNames.map((name) =>
    children.findIndex((node) => node.textContent.trim() === name),
  );

  return headingIndexes.map((start, index) => {
    const end = headingIndexes[index + 1] ?? children.length;
    const contentNodes = children.slice(start + 1, end).filter((node) => !/^_{8,}$/.test(node.textContent.trim()));
    const container = doc.createElement("div");
    contentNodes.forEach((node) => container.append(node.cloneNode(true)));
    const meta = orientationSectionMeta[index];
    const sectionKey = meta.key || meta.short;
    container.querySelectorAll("p").forEach((paragraph) => emphasizeLeadingLabel(paragraph, doc));
    normalizeListItemLines(container, doc);
    groupDirectoryBySite(container, doc, sectionKey);
    groupCommunicationContent(container, doc, sectionKey);
    addPoolParty(container, doc, sectionKey);
    groupProcedures(container, doc, sectionKey);
    addAdvancedAdenomaInfographic(container, doc, sectionKey);
    groupSchedules(container, doc, sectionKey);
    groupStandardSections(container, doc, sectionKey);
    Array.from(container.children).forEach((node) => {
      if (node.matches("ol, ul")) node.classList.add("orientation-list-grid");
      if (node.matches("blockquote")) node.classList.add("orientation-callout");
      if (node.matches("p")) {
        const onlyStrong = node.children.length === 1 && node.firstElementChild?.tagName === "STRONG";
        node.classList.add(onlyStrong ? "orientation-subheading" : "orientation-prose-block");
        if (node.querySelector("em")) node.classList.add("orientation-callout");
      }
    });

    return {
      ...meta,
      id: sectionId(sectionKey),
      sourceLabel: orientationSectionNames[index].replace(/:$/, ""),
      html: container.innerHTML,
      text: container.textContent.toLowerCase(),
    };
  });
}

function CriteriaExplanation({ explanation }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const hideTimer = useRef(null);
  const cancelHide = () => window.clearTimeout(hideTimer.current);
  const show = () => { cancelHide(); setOpen(true); };
  const hideSoon = () => { cancelHide(); hideTimer.current = window.setTimeout(() => setOpen(false), 180); };

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);
  useEffect(() => {
    if (!open) return undefined;
    const dismiss = (event) => {
      if (event.type === "keydown" && event.key !== "Escape") return;
      if (event.type === "pointerdown" && (triggerRef.current?.contains(event.target) || tooltipRef.current?.contains(event.target))) return;
      setOpen(false);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) { setPosition(null); return undefined; }
    const update = () => {
      const anchor = triggerRef.current.getBoundingClientRect();
      const card = tooltipRef.current.getBoundingClientRect();
      const margin = 12;
      const below = anchor.bottom + 8;
      setPosition({
        left: Math.max(margin, Math.min(anchor.right - card.width, document.documentElement.clientWidth - card.width - margin)),
        top: Math.max(margin, Math.min(below + card.height <= window.innerHeight - margin ? below : anchor.top - card.height - 8, window.innerHeight - card.height - margin)),
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(tooltipRef.current);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  return <>
    <button type="button" className={`criteria-help${explanation.tone === "sticky" ? " criteria-help-sticky" : ""}`} ref={triggerRef}
      aria-label={explanation.label} aria-describedby={open ? explanation.id : undefined}
      aria-expanded={open} aria-controls={explanation.id}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") show(); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") hideSoon(); }}
      onFocus={() => { if (window.matchMedia("(hover: hover)").matches) show(); }}
      onBlur={() => setOpen(false)}
      onClick={(event) => { cancelHide(); setOpen(event.detail === 0 || window.matchMedia("(hover: hover)").matches ? true : !open); }}
    ><span aria-hidden="true">{explanation.icon || "?"}</span></button>
    {open && createPortal(<span role="tooltip" id={explanation.id} ref={tooltipRef}
      className={`criteria-explanation${explanation.tone === "sticky" ? " criteria-explanation-sticky" : ""}`} style={{ ...position, visibility: position ? "visible" : "hidden" }}
      onPointerEnter={cancelHide} onPointerLeave={hideSoon}
    >{explanation.text}</span>, document.body)}
  </>;
}

function CriteriaItem({ item }) {
  if (typeof item === "string") return <li>{item}</li>;
  return (
    <li>
      {item.text}
      {item.emphasis && <> <strong className="criteria-emphasis">{item.emphasis}</strong></>}
      {(item.explanation || item.note) && <> <span className="criteria-help-controls">{item.explanation && <CriteriaExplanation explanation={item.explanation} />}{item.note && <CriteriaExplanation explanation={item.note} />}</span></>}
      {item.contrast && <div className="criteria-contrast">
        {item.contrast.map((lane) => (
          <section className={`criteria-lane criteria-lane-${lane.tone}`} key={lane.label}>
            <p>{lane.label}</p>
            <strong>{lane.title}</strong>
            <ul>{lane.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
          </section>
        ))}
      </div>}
    </li>
  );
}

function CriteriaCard({ section, index }) {
  return (
    <article
      id={`criteria-${section.id}`}
      className={`criteria-card tone-card-${section.tone}`}
      style={{ "--order": index, "--delay": `${(index - 1) * 45}ms` }}
    >
      <span className="card-index">{String(index).padStart(2, "0")}</span>
      <h2>{section.title}</h2>
      <ul>{section.items.map((item) => <CriteriaItem key={typeof item === "string" ? item : item.text} item={item} />)}</ul>
      {section.note && <div className="criteria-card-note"><CriteriaExplanation explanation={section.note} /></div>}
    </article>
  );
}

function cardFor(id) {
  const section = policySections.find((candidate) => candidate.id === id);
  const index = policySections.findIndex((candidate) => candidate.id === id) + 1;
  return <CriteriaCard section={section} index={index} key={id} />;
}

function MedicationHolds() {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const dismissedRef = useRef(false);
  const restoringFocusRef = useRef(false);

  const close = () => {
    dismissedRef.current = true;
    // Restore focus while the trigger is interactive, before removing the sheet.
    if (pinned) document.querySelector(".page-zoom-surface")?.removeAttribute("inert");
    restoringFocusRef.current = true;
    triggerRef.current?.focus({ preventScroll: true });
    restoringFocusRef.current = false;
    setOpen(false);
    setPinned(false);
  };

  useEffect(() => {
    const rearmHover = (event) => {
      if (event.pointerType !== "mouse" || !dismissedRef.current) return;
      const bounds = triggerRef.current?.getBoundingClientRect();
      if (bounds && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dismissedRef.current = false;
    };
    document.addEventListener("pointermove", rearmHover);
    return () => document.removeEventListener("pointermove", rearmHover);
  }, []);

  useLayoutEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
      if (pinned && event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    const surface = document.querySelector(".page-zoom-surface");
    const previousOverflow = document.body.style.overflow;
    if (pinned) {
      surface?.setAttribute("inert", "");
      document.body.style.overflow = "hidden";
      closeRef.current?.focus({ preventScroll: true });
    }
    return () => {
      document.removeEventListener("keydown", handleKey);
      if (pinned) {
        surface?.removeAttribute("inert");
        document.body.style.overflow = previousOverflow;
      }
    };
  }, [open, pinned]);

  return (
    <div className="medication-control"
      onPointerEnter={(event) => { if (event.pointerType === "mouse" && !dismissedRef.current) setOpen(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse" && !pinned) setOpen(false); }}
      onFocusCapture={() => {
        // Touch focus precedes click: opening a sheet here would cover the tap.
        if (!restoringFocusRef.current && window.matchMedia("(hover: hover)").matches) setOpen(true);
      }}
      onBlurCapture={(event) => { if (!pinned && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    >
      <button className="medication-trigger" type="button" ref={triggerRef}
        aria-haspopup="dialog" aria-expanded={open} aria-controls="medication-holds-panel"
        onClick={() => { setOpen(true); setPinned(true); }}
      >
        <svg className="medication-pill-icon" viewBox="0 0 24 24" aria-hidden="true">
          <g transform="rotate(-45 12 12)"><rect x="3" y="7" width="18" height="10" rx="5" /><path d="M12 7v10" /></g>
        </svg>
        <span><strong>Medication holds</strong><small>(DOAC/Diabetes meds)</small></span>
        <i aria-hidden="true">↗</i>
      </button>
      {open && createPortal(
        <>
          {pinned && <button className="inbasket-backdrop medication-backdrop" type="button" tabIndex={-1} aria-label="Dismiss medication holds" onClick={close} />}
          <section className="inbasket-panel medication-panel" id="medication-holds-panel" role="dialog"
            aria-modal={pinned ? "true" : undefined} aria-labelledby="medication-holds-title"
          >
            <header className="inbasket-panel-header">
              <div><p>DSA GI procedure preparation</p><h2 id="medication-holds-title">Medication holds</h2><small>Hold intervals before your procedure</small></div>
              <button className="inbasket-close" type="button" ref={closeRef} aria-label="Close medication holds" onClick={close}>×</button>
            </header>
            <div className="medication-sections">
              {medicationHoldSections.map((section) => (
                <section className={`medication-section medication-${section.id}`} aria-labelledby={`medication-${section.id}-title`} key={section.id}>
                  <header><h3 id={`medication-${section.id}-title`}>{section.title}</h3><p>{section.subtitle}</p></header>
                  {section.groups.map((group) => (
                    <section className="medication-hold-group" key={group.timing}>
                      <h4>{group.timing}</h4>
                      <ul>{group.entries.map((entry) => <li key={entry.medications}><span>{entry.medications}</span>{entry.detail && <strong>{entry.detail}</strong>}</li>)}</ul>
                    </section>
                  ))}
                </section>
              ))}
            </div>
          </section>
        </>, document.body,
      )}
    </div>
  );
}

function CriteriaMatrix() {
  return (
    <main className="reference-page" id="sedation-panel" role="tabpanel" aria-labelledby="sedation-tab">
      <header className="reference-heading">
        <div className="reference-meta-row">
          <p className="eyebrow">DSA GI procedural sedation · Revised {POLICY_VERSION}</p>
          <p className="reference-review-date">next review date February 2027</p>
        </div>
        <div className="reference-title-row">
          <h1>Sedation criteria, at a glance.</h1>
          <MedicationHolds />
        </div>
      </header>

      <div className="criteria-columns">
        {columnLayout.map((column, columnIndex) => (
          <div className="criteria-column" key={columnIndex}>
            {column.map(cardFor)}
          </div>
        ))}
      </div>
    </main>
  );
}

function Avatar({ provider, compact = false }) {
  const initials = provider.initials || provider.name.split(/[\s.-]+/).map((part) => part[0]).join("").slice(0, 2);
  if (!provider.photo) {
    return <span className={`provider-avatar provider-initials ${compact ? "avatar-compact" : ""}`} aria-hidden="true">{initials}</span>;
  }
  return (
    <span className={`provider-avatar ${compact ? "avatar-compact" : ""}`}>
      <img src={`${import.meta.env.BASE_URL}portraits/${provider.photo}`} alt="" loading="lazy" />
    </span>
  );
}

function Provider({ provider }) {
  return (
    <li className={provider.transition ? "provider-row provider-transition" : "provider-row"}>
      <Avatar provider={provider} />
      <span className="provider-identity">
        <strong>{provider.name}</strong>
        {provider.role && <small>{provider.role}</small>}
      </span>
      {provider.tag && <span className="provider-tag">{provider.tag}</span>}
      {provider.transition && (
        <span className="transition-target">
          <span aria-hidden="true">→</span>
          <Avatar provider={provider.transition} compact />
          <span><strong>{provider.transition.name}</strong><small>{provider.transition.tag}</small></span>
        </span>
      )}
    </li>
  );
}

function maCoverageDetails(item, coverageOnly) {
  if (!item) return "";

  return [item.label || (coverageOnly ? "Coverage" : "Assigned days"), item.days, item.note]
    .filter(Boolean)
    .join(" · ");
}

function PodCard({ pod, siteCode }) {
  const maAssignments = [
    ...pod.mas.map((name) => ({
      name,
      coverageOnly: false,
      schedule: pod.schedule.find((item) => item.name === name),
    })),
    ...pod.schedule
      .filter((item) => !pod.mas.includes(item.name))
      .map((item) => ({ name: item.name, coverageOnly: true, schedule: item })),
  ];

  return (
    <article className="pod-card" style={{ "--pod-delay": `${pod.number * 55}ms` }}>
      <header className="pod-header">
        <span>{siteCode}</span>
        <strong>Pod {String(pod.number).padStart(2, "0")}</strong>
      </header>

      <section className="ma-assignment">
        <p>MA responsible</p>
        <div className="ma-roster">
          {maAssignments.map((ma) => {
            const details = maCoverageDetails(ma.schedule, ma.coverageOnly);
            const tooltipId = `${siteCode}-pod-${pod.number}-${ma.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-coverage`;

            return (
              <span
                className={`ma-chip${ma.coverageOnly ? " ma-chip-coverage" : ""}${details ? " has-tooltip" : ""}`}
                tabIndex={details ? 0 : undefined}
                aria-describedby={details ? tooltipId : undefined}
                key={ma.name}
              >
                <strong>{ma.name}</strong>
                {details && <span className="ma-tooltip" role="tooltip" id={tooltipId}>{details}</span>}
              </span>
            );
          })}
        </div>
      </section>

      <section className="provider-panel">
        <div className="pod-section-label"><span>Physician panel</span><b>{pod.providers.length}</b></div>
        <ul>{pod.providers.map((provider) => <Provider provider={provider} key={provider.name} />)}</ul>
      </section>
    </article>
  );
}

function SitePodlets({ site }) {
  return (
    <section className={`site-podlets site-${site.id}`}>
      <header className="site-ribbon">
        <span className="site-code">{site.code}</span>
        <div><h2>{site.name}</h2><p>{site.descriptor}</p></div>
        <strong>{site.pods.length} active pods</strong>
      </header>

      <div className="pod-grid">
        {site.pods.map((pod) => <PodCard pod={pod} siteCode={site.code} key={pod.number} />)}
      </div>

      <aside className="site-support" aria-label={`${site.name} support coverage`}>
        {site.support.map((item) => (
          <div key={item.label}>
            <span>{item.label}</span>
            <strong>{item.people.join(" · ")}</strong>
            {item.note && <small>{item.note}</small>}
          </div>
        ))}
      </aside>
    </section>
  );
}

function InBasketPerson({ person }) {
  return (
    <span className="inbasket-person">
      <Avatar provider={person} />
      <span>
        <strong>{person.name}</strong>
        {person.role && <small>{person.role}</small>}
      </span>
    </span>
  );
}

function InBasketCoverage() {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const triggerRef = useRef(null);
  const restoringFocusRef = useRef(false);
  const dismissedRef = useRef(false);

  const close = (returnFocus = false) => {
    // Removing a pinned backdrop can expose the still-hovered trigger again.
    dismissedRef.current = true;
    setPinned(false);
    setOpen(false);
    if (returnFocus) requestAnimationFrame(() => {
      // Dismissal returns focus without treating it as a new preview request.
      restoringFocusRef.current = true;
      triggerRef.current?.focus({ preventScroll: true });
      restoringFocusRef.current = false;
    });
  };

  useEffect(() => {
    const rearmHover = (event) => {
      if (event.pointerType !== "mouse" || !dismissedRef.current) return;
      const bounds = triggerRef.current?.getBoundingClientRect();
      if (bounds && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) {
        dismissedRef.current = false;
      }
    };
    document.addEventListener("pointermove", rearmHover);
    return () => document.removeEventListener("pointermove", rearmHover);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open]);

  const handleBlur = (event) => {
    if (!pinned && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  return (
    <div
      className="inbasket-control"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && !dismissedRef.current) setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        if (!pinned) setOpen(false);
      }}
      onFocusCapture={() => { if (!restoringFocusRef.current) setOpen(true); }}
      onBlurCapture={handleBlur}
    >
      <button
        className="inbasket-trigger"
        type="button"
        ref={triggerRef}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="inbasket-coverage-panel"
        onClick={() => {
          if (pinned) close(false);
          else {
            setPinned(true);
            setOpen(true);
          }
        }}
      >
        <span>In Basket</span>
        <strong>Podlet Coverage</strong>
        <i aria-hidden="true">↗</i>
      </button>

      {open && (
        <>
          {pinned && <button className="inbasket-backdrop" type="button" tabIndex={-1} aria-label="Close in-basket podlet coverage" onClick={() => close(true)} />}
          <section
            className={`inbasket-panel inbasket-coverage-panel${pinned ? " is-pinned" : ""}`}
            id="inbasket-coverage-panel"
            role="dialog"
            aria-modal={pinned ? "true" : undefined}
            aria-labelledby="inbasket-coverage-title"
          >
            <header className="inbasket-panel-header">
              <div>
                <p>DSA GI operational reference</p>
                <h2 id="inbasket-coverage-title">In Basket Podlet Coverage</h2>
                <small>Source-provided coverage snapshot</small>
              </div>
              <button type="button" className="inbasket-close" aria-label="Close in-basket podlet coverage" onClick={() => close(true)}>×</button>
            </header>
            <div className="inbasket-groups">
              {inBasketCoverageGroups.map((group) => (
                <section className={`inbasket-group${group.role ? " inbasket-group-pa" : ""}`} aria-label={`Coverage group: ${group.members.map((person) => person.name).join(", ")}`} key={group.id}>
                  {group.role && <header><small>{group.role}</small></header>}
                  <div className="inbasket-members">
                    {group.members.map((person) => <InBasketPerson person={person} key={person.name} />)}
                  </div>
                </section>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function CoveragePodlets() {
  return (
    <main className="coverage-page" id="coverage-panel" role="tabpanel" aria-labelledby="coverage-tab">
      <header className="coverage-heading">
        <div>
          <p className="eyebrow">DSA GI clinical operations · MA–MD alignment · 2026 assignments</p>
          <h1>DSA GI<br />MA-MD Podlets</h1>
        </div>
        <div className="coverage-actions">
          <InBasketCoverage />
          <div className="coverage-key" aria-label="Coverage key">
            <span><i className="key-ma" />MA ownership</span>
            <span><i className="key-md" />Physician panel</span>
            <span><i className="key-new" />New / transition</span>
          </div>
        </div>
      </header>

      <div className="site-stack">
        {coverageSites.map((site) => <SitePodlets site={site} key={site.id} />)}
      </div>
    </main>
  );
}

function OrientationMaterials({ initialSection }) {
  const today = usePacificToday();
  const recentUpdates = useMemo(() => recentFieldGuideUpdates(changeLogEntries, today), [today]);
  const sections = useMemo(() => parseOrientationSource(orientationSource), []);
  const [query, setQuery] = useState("");
  const [activeSectionId, setActiveSectionId] = useState(() => sections.find((section) => section.id === sectionId(initialSection || ""))?.id || sections[0]?.id);
  const [showChoosingWiselyInfographic, setShowChoosingWiselyInfographic] = useState(false);
  const [workflowImage, setWorkflowImage] = useState(null);
  const [activePresentation, setActivePresentation] = useState(null);
  const [visibleMatchCount, setVisibleMatchCount] = useState(0);
  const [foldoutState, setFoldoutState] = useState({ count: 0, allOpen: false });
  const orientationContentRef = useRef(null);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleSections = normalizedQuery
    ? sections.filter((section) => `${section.sourceLabel} ${section.descriptor} ${section.text}`.toLowerCase().includes(normalizedQuery))
    : sections;
  const activeSection = visibleSections.find((section) => section.id === activeSectionId) || visibleSections[0];
  const activeSectionMarkup = useMemo(() => ({ __html: activeSection?.html || "" }), [activeSection?.html]);
  const isChoosingWisely = activeSection?.short === "Choosing Wisely";
  const choosingWiselyInfographic = `${import.meta.env.BASE_URL}choosing-wisely-graduation-jan-sep-2026.webp`;

  useEffect(() => {
    document.getElementById(`${activeSectionId}-tab`)?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [activeSectionId]);

  useEffect(() => {
    const content = orientationContentRef.current;
    if (!content || !activeSection) {
      setVisibleMatchCount(0);
      return;
    }

    content.innerHTML = activeSection.html;
    if (!normalizedQuery) {
      setVisibleMatchCount(0);
      return;
    }

    const documentView = content.ownerDocument.defaultView;
    const textWalker = content.ownerDocument.createTreeWalker(
      content,
      documentView.NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent || !node.nodeValue.toLowerCase().includes(normalizedQuery)) {
            return documentView.NodeFilter.FILTER_REJECT;
          }
          if (parent.closest("script, style, iframe, button, input, textarea, option, mark.search-highlight, .sr-only")) {
            return documentView.NodeFilter.FILTER_REJECT;
          }
          return documentView.NodeFilter.FILTER_ACCEPT;
        },
      },
    );
    const matchingTextNodes = [];
    while (textWalker.nextNode()) matchingTextNodes.push(textWalker.currentNode);

    const matcher = new RegExp(escapeSearchPattern(normalizedQuery), "gi");
    let nextMatchCount = 0;
    matchingTextNodes.forEach((textNode) => {
      const fragment = content.ownerDocument.createDocumentFragment();
      const text = textNode.nodeValue;
      let previousIndex = 0;

      text.replace(matcher, (match, matchIndex) => {
        fragment.append(text.slice(previousIndex, matchIndex));
        const mark = content.ownerDocument.createElement("mark");
        mark.className = "search-highlight";
        mark.textContent = match;
        fragment.append(mark);
        previousIndex = matchIndex + match.length;
        nextMatchCount += 1;
        return match;
      });
      fragment.append(text.slice(previousIndex));
      textNode.replaceWith(fragment);
    });

    content.querySelectorAll("mark.search-highlight").forEach((mark) => {
      let parentAccordion = mark.closest("details");
      while (parentAccordion && content.contains(parentAccordion)) {
        parentAccordion.open = true;
        parentAccordion = parentAccordion.parentElement?.closest("details");
      }
    });
    const firstContentMatch = content.querySelector("mark.search-highlight");
    if (firstContentMatch) {
      requestAnimationFrame(() => {
        if (firstContentMatch.isConnected) firstContentMatch.scrollIntoView({ block: "center", inline: "nearest" });
      });
    }
    setVisibleMatchCount(nextMatchCount);
  }, [activeSection, normalizedQuery]);

  useEffect(() => {
    const content = orientationContentRef.current;
    function syncFoldouts() {
      const foldouts = Array.from(content?.querySelectorAll("details") || []);
      setFoldoutState({ count: foldouts.length, allOpen: foldouts.length > 0 && foldouts.every((foldout) => foldout.open) });
    }
    syncFoldouts();
    // Native toggle events do not bubble; capture includes every nested foldout.
    content?.addEventListener("toggle", syncFoldouts, true);
    return () => content?.removeEventListener("toggle", syncFoldouts, true);
  }, [activeSection, normalizedQuery]);

  function toggleAllFoldouts() {
    const foldouts = Array.from(orientationContentRef.current?.querySelectorAll("details") || []);
    const open = !foldouts.every((foldout) => foldout.open);
    foldouts.forEach((foldout) => { foldout.open = open; });
    setFoldoutState({ count: foldouts.length, allOpen: foldouts.length > 0 && open });
  }

  function handleSectionKeyDown(event, currentIndex) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = currentIndex;
    if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + visibleSections.length) % visibleSections.length;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % visibleSections.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = visibleSections.length - 1;
    const nextSection = visibleSections[nextIndex];
    setActiveSectionId(nextSection.id);
    requestAnimationFrame(() => document.getElementById(`${nextSection.id}-tab`)?.focus());
  }

  async function copyCommunicationValue(button) {
    const value = button.dataset.copyValue;
    const label = button.querySelector(".copy-button-label");
    const status = button.closest("details")?.querySelector(".copy-status");

    try {
      await navigator.clipboard.writeText(value);
      button.classList.add("is-copied");
      label.textContent = "Copied";
      if (status) status.textContent = `Copied ${value} to the clipboard.`;
      window.setTimeout(() => {
        if (!button.isConnected) return;
        button.classList.remove("is-copied");
        label.textContent = "Copy";
      }, 1800);
    } catch {
      label.textContent = "Try again";
      if (status) status.textContent = `${value} could not be copied. Select it and copy it manually.`;
    }
  }

  function handleOrientationContentClick(event) {
    const presentationButton = event.target.closest("[data-presentation-resource]");
    const selectedPresentation = [ergonomicsPresentation, monthlyDepartmentResources["2026-07"][0]].find((resource) => resource.id === presentationButton?.dataset.presentationResource);
    if (selectedPresentation) {
      setActivePresentation(selectedPresentation);
      return;
    }

    const imageButton = event.target.closest("[data-workflow-image]");
    if (imageButton) {
      const image = imageButton.querySelector("img");
      setWorkflowImage({ src: image.src, alt: image.alt, title: imageButton.dataset.imageTitle, trigger: imageButton });
      return;
    }

    const copyButton = event.target.closest("[data-copy-value]");
    if (copyButton) {
      event.preventDefault();
      void copyCommunicationValue(copyButton);
      return;
    }

    const chapterLink = event.target.closest("[data-skills-day-start]");
    if (!chapterLink || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const content = event.currentTarget;
    const player = content.querySelector("#skills-day-player");
    const nowPlaying = content.querySelector(".skills-day-now-playing");
    if (!player || !nowPlaying) return;

    const seconds = chapterLink.dataset.skillsDayStart;
    const chapterTitle = chapterLink.dataset.skillsDayTitle;
    player.src = `${skillsDayVideo.embedUrl}&start=${seconds}&autoplay=1`;
    player.title = `${skillsDayVideo.title} — ${chapterTitle}`;
    content.querySelectorAll("[data-skills-day-start]").forEach((link) => link.removeAttribute("aria-current"));
    chapterLink.setAttribute("aria-current", "true");
    nowPlaying.textContent = `Now playing: ${chapterTitle} (${chapterLink.querySelector("span").textContent})`;
  }

  return (
    <main className="orientation-page" id="orientation-panel" role="tabpanel" aria-labelledby="orientation-tab">
      <h1 className="sr-only">New Physician Orientation Materials</h1>

      <section className="orientation-tools" aria-label="Orientation guide tools">
        <label className="orientation-search">
          <span>Search the field guide</span>
          <div>
            <i aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try ‘vacation’, ‘Hep C’, ‘QuikAction’…"
            />
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search">Clear</button>}
          </div>
        </label>

        <nav className="orientation-subtabs" role="tablist" aria-label="Orientation sections">
          {visibleSections.map((section, index) => (
            <button
              className={`orientation-subtab tone-${section.tone}${activeSection?.id === section.id ? " active" : ""}${recentUpdates[section.short] ? " is-recently-updated" : ""}`}
              data-updated={recentUpdates[section.short]}
              aria-description={recentUpdates[section.short] ? `${fieldGuideUpdateLabel(recentUpdates[section.short])}. Content updated within the past 30 days.` : undefined}
              id={`${section.id}-tab`}
              type="button"
              role="tab"
              aria-selected={activeSection?.id === section.id}
              aria-controls={`${section.id}-panel`}
              tabIndex={activeSection?.id === section.id ? 0 : -1}
              onClick={() => setActiveSectionId(section.id)}
              onKeyDown={(event) => handleSectionKeyDown(event, index)}
              key={section.id}
            >
              <span>{String(sections.indexOf(section) + 1).padStart(2, "0")}</span>
              <strong>{highlightSearchText(section.short, normalizedQuery)}</strong>
              <small>{highlightSearchText(section.descriptor, normalizedQuery)}</small>
              {recentUpdates[section.short] && <em className="section-update-hint" aria-hidden="true">{fieldGuideUpdateLabel(recentUpdates[section.short])}</em>}
            </button>
          ))}
        </nav>
      </section>

      <div className="orientation-results" aria-live="polite">
        <span>{normalizedQuery ? `${visibleSections.length} of ${sections.length} section tabs match “${query.trim()}” · ${visibleMatchCount} highlighted ${visibleMatchCount === 1 ? "match" : "matches"} in this section` : "Choose a section tab to change the field below"}</span>
        {activeSection && <small>Viewing {activeSection.sourceLabel}</small>}
      </div>

      <div className="orientation-sections">
        {activeSection && (
          <section
            className={`orientation-card tone-${activeSection.tone}${activeSection.sensitive ? " orientation-card-sensitive" : ""}${recentUpdates[activeSection.short] ? " is-recently-updated" : ""}`}
            id={`${activeSection.id}-panel`}
            role="tabpanel"
            aria-labelledby={`${activeSection.id}-tab`}
            key={activeSection.id}
          >
            <header className={`orientation-card-header${isChoosingWisely ? " has-infographic" : ""}`}>
              <span className="orientation-number">{String(sections.indexOf(activeSection) + 1).padStart(2, "0")}</span>
              <span><strong>{highlightSearchText(activeSection.sourceLabel, normalizedQuery)}</strong><small>{highlightSearchText(activeSection.descriptor, normalizedQuery)}</small></span>
              <button
                className="orientation-expand-all"
                type="button"
                onClick={toggleAllFoldouts}
                disabled={foldoutState.count === 0}
                aria-expanded={foldoutState.allOpen}
                aria-controls={`${activeSection.id}-content`}
                title={foldoutState.count === 0 ? "This section is already fully visible" : `${foldoutState.allOpen ? "Collapse" : "Expand"} all subsections in ${activeSection.short}`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Z" />
                  <path d="M9 3v16M15 5v16" />
                </svg>
                <span>{foldoutState.allOpen ? "Collapse all" : "Expand all"}</span>
              </button>
              {activeSection.sensitive && <b>Internal details</b>}
              {isChoosingWisely && (
                <button
                  className="cw-infographic-launch"
                  type="button"
                  aria-haspopup="dialog"
                  aria-label="Expand Choosing Wisely graduation infographic"
                  onClick={() => setShowChoosingWiselyInfographic(true)}
                >
                  <img src={choosingWiselyInfographic} alt="" loading="lazy" />
                  <span aria-hidden="true">Expand</span>
                </button>
              )}
            </header>
            <div
              className="orientation-content"
              id={`${activeSection.id}-content`}
              ref={orientationContentRef}
              onClick={handleOrientationContentClick}
              dangerouslySetInnerHTML={activeSectionMarkup}
            />
          </section>
        )}
        {visibleSections.length === 0 && (
          <div className="orientation-empty">
            <span aria-hidden="true">0</span>
            <h2>No matching section</h2>
            <p>Try a shorter term or search for a person, service, smartphrase or workflow.</p>
            <button type="button" onClick={() => setQuery("")}>Show the full guide</button>
          </div>
        )}
      </div>

      <PresentationViewer resource={activePresentation} onClose={() => setActivePresentation(null)} />
      {workflowImage && <WorkflowScreenshotDialog image={workflowImage} onClose={() => setWorkflowImage(null)} />}
      {showChoosingWiselyInfographic && (
        <div
          className="cw-infographic-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowChoosingWiselyInfographic(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setShowChoosingWiselyInfographic(false);
          }}
        >
          <figure
            className="cw-infographic-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cw-infographic-title"
          >
            <button
              className="cw-infographic-close"
              type="button"
              aria-label="Close Choosing Wisely infographic"
              autoFocus
              onClick={() => setShowChoosingWiselyInfographic(false)}
            >
              <span aria-hidden="true">×</span>
            </button>
            <img
              src={choosingWiselyInfographic}
              alt="Choosing Wisely year-to-date infographic: 281 patients graduated from surveillance colonoscopy from January through September 2026, freeing 56 procedure units. Five colonoscopies equal one procedure unit."
            />
            <figcaption id="cw-infographic-title">Choosing Wisely · Graduation from Surveillance Colonoscopy · January–September 2026</figcaption>
          </figure>
        </div>
      )}
    </main>
  );
}

function DtmPage() {
  const medicationCount = dtmMedicationGroups.reduce((count, group) => count + group.rows.length, 0);

  return (
    <main className="dtm-page" id="dtm-panel" role="tabpanel" aria-labelledby="dtm-tab">
      <header className="dtm-hero">
        <div>
          <p className="dtm-kicker">Desktop Medicine · Phase I</p>
          <h1>Pharmacy refill support is live.</h1>
          <p className="dtm-lede">Pharmacy may renew the defined GI medications when no refills remain, using the working agreement below and routing exceptions back to the prescribing provider.</p>
        </div>
        <div className="dtm-live-stamp" aria-label="Live October 14, 2026">
          <span>Live</span>
          <time dateTime="2026-10-14">Oct 14 · 2026</time>
        </div>
      </header>

      <aside className="dtm-launch-note" aria-labelledby="dtm-launch-note-title">
        <header>
          <h2 id="dtm-launch-note-title">Phase I launch note</h2>
          <time dateTime="2026-10-14">October 14, 2026</time>
        </header>
        <div className="dtm-launch-note-sections">
          <section aria-labelledby="dtm-readiness-title">
            <h3 id="dtm-readiness-title">Readiness Requirements</h3>
            <p>If physicians did not attend the Town Hall, they should watch the recording.</p>
            <p>Physicians must complete the Pharmacy Authorization Form, Clinician Protocol Authorization</p>
          </section>
          <section aria-labelledby="dtm-impact-title">
            <h3 id="dtm-impact-title">Operational Impact</h3>
            <p>Physicians may notice fewer messages in their InBasket.</p>
            <p>The Desktop Medicine Pharmacy team will manage messages tagged Clinical Medication Request, as appropriate.</p>
          </section>
          <section className="dtm-launch-feedback" aria-labelledby="dtm-feedback-title">
            <h3 id="dtm-feedback-title">Feedback</h3>
            <p>We welcome your feedback as we launch this phase. Please send feedback to <a href="mailto:DMSpecialtyFeedback@kp.org">DMSpecialtyFeedback@kp.org</a> with the following information</p>
          </section>
        </div>
      </aside>

      <section className="dtm-bulletin" aria-labelledby="dtm-bulletin-title">
        <div className="dtm-bulletin-mark" aria-hidden="true">DTM</div>
        <div>
          <p className="dtm-kicker">Bulletin</p>
          <h2 id="dtm-bulletin-title">What changes in Phase I</h2>
          <p>When an eligible prescription has no refills, Pharmacy can review the chart, order required monitoring under the provider's name, remind the patient to complete it, document the refill, and authorize within the agreement's limits.</p>
        </div>
      </section>

      <section className="dtm-workflow" aria-label="Desktop Medicine workflow">
        <article>
          <span>01</span>
          <h2>Pharmacy checks</h2>
          <p>Required labs, surveillance, medication status, and—where specified—a GI visit within the last year.</p>
        </article>
        <article>
          <span>02</span>
          <h2>Pharmacy renews</h2>
          <p>Eligible prescriptions receive no more than the medication-specific interval, with a six-month maximum for qualifying biologics and a three-month maximum for small molecules, DMARDs, and other listed medications.</p>
        </article>
        <article>
          <span>03</span>
          <h2>Pharmacy routes back</h2>
          <p>Out-of-criteria cases, significantly overdue monitoring, noncompletion, symptoms, tolerance concerns, and discontinued, held, or changed medications return to the provider.</p>
        </article>
      </section>

      <section className="dtm-boundaries" aria-labelledby="dtm-boundaries-title">
        <div>
          <p className="dtm-kicker">Scope boundary</p>
          <h2 id="dtm-boundaries-title">Outside Phase I</h2>
        </div>
        <ul>
          <li>Lasix and Aldactone</li>
          <li>Hepatitis B medications</li>
          <li>Controlled substances</li>
          <li>SSRIs, SNRIs, and TCAs</li>
          <li>Antibiotics, except rifaximin for hepatic encephalopathy</li>
          <li>Steroids and hemorrhoid medications</li>
        </ul>
      </section>

      <section className="dtm-agreement" aria-labelledby="dtm-agreement-title">
        <header>
          <div>
            <p className="dtm-kicker">Working agreement · {medicationCount} entries</p>
            <h2 id="dtm-agreement-title">Medication matrix</h2>
          </div>
          <p>Supplied for the October 14 launch. Feedback will refine the agreement. A blank field means the source did not specify additional guidance.</p>
        </header>

        <div className="dtm-groups">
          {dtmMedicationGroups.map((group, groupIndex) => (
            <details className="dtm-group" open={groupIndex === 0} key={group.title}>
              <summary>
                <span>{String(groupIndex + 1).padStart(2, "0")}</span>
                <strong>{group.title}</strong>
                <small>{group.rows.length} medications</small>
              </summary>
              <div className="dtm-table-wrap">
                <table>
                  <caption className="sr-only">{group.title} refill agreement</caption>
                  <thead>
                    <tr>
                      <th scope="col">Medication</th>
                      <th scope="col">Class</th>
                      <th scope="col">Review requirements</th>
                      <th scope="col">Comments</th>
                      <th scope="col">Refill limit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.rows.map((medication, medicationIndex) => (
                      <tr key={`${medication.generic}-${medication.brand || "none"}-${medicationIndex}`}>
                        <th scope="row">
                          <strong>{medication.generic}</strong>
                          {medication.brand && <span>{medication.brand}</span>}
                        </th>
                        <td>{[medication.therapeuticClass, medication.pharmacySubclass].filter(Boolean).join(" · ") || <span className="dtm-unspecified">Not specified</span>}</td>
                        <td>
                          {medication.requirements || <span className="dtm-unspecified">Not specified</span>}
                          {medication.labComments && <small>{medication.labComments}</small>}
                        </td>
                        <td>{medication.comments || <span className="dtm-unspecified">Not specified</span>}</td>
                        <td className="dtm-refill">{medication.refills || <span className="dtm-unspecified">Not specified</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ))}
        </div>
      </section>

      <aside className="dtm-provider-note" aria-labelledby="dtm-provider-note-title">
        <strong id="dtm-provider-note-title">Provider responsibility remains unchanged.</strong>
        <p>Providers review results and decide whether therapy continues. Patients actively followed by the regional IBD pharmacy team route to that team; the identification process is still being developed with Alex Huey and the regional IBD pharmacy team.</p>
      </aside>
    </main>
  );
}

function FolderTabs({ activeTab, onChange }) {
  function handleKeyDown(event, currentIndex) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = currentIndex;
    if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    onChange(tabs[nextIndex].id);
    requestAnimationFrame(() => document.getElementById(`${tabs[nextIndex].id}-tab`)?.focus());
  }

  return (
    <nav className="folder-tabs" role="tablist" aria-label="DSA GI reference sections">
      {tabs.map((tab, index) => (
        <button
          className={`folder-tab${tab.icon ? " folder-tab-home" : ""} ${activeTab === tab.id ? "active" : ""}`}
          id={`${tab.id}-tab`}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          aria-controls={`${tab.id}-panel`}
          tabIndex={activeTab === tab.id ? 0 : -1}
          onClick={() => onChange(tab.id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
          key={tab.id}
        >
          {tab.icon ? <CalendarIcon /> : <span aria-hidden="true">{tab.index}</span>}
          <strong className={tab.icon ? "sr-only" : undefined}>{tab.label}</strong>
        </button>
      ))}
    </nav>
  );
}

function ZoomControl({ zoom, onZoomChange }) {
  const [open, setOpen] = useState(false);
  const currentIndex = zoomLevels.indexOf(zoom);

  useEffect(() => {
    if (!open) return undefined;
    function closeOnEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <div className={`zoom-control${open ? " is-open" : ""}`}>
      <button
        className="zoom-trigger"
        type="button"
        aria-label={`Zoom page, currently ${zoom}%`}
        aria-expanded={open}
        aria-controls="zoom-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <ZoomIcon />
        <span>{zoom}%</span>
      </button>
      {open && (
        <div className="zoom-panel" id="zoom-panel" role="group" aria-label="Page zoom controls">
          <header><strong>Page zoom</strong><span>{zoom}%</span></header>
          <div>
            <button
              type="button"
              aria-label="Zoom out"
              disabled={currentIndex === 0}
              onClick={() => onZoomChange(zoomLevels[currentIndex - 1])}
            >−</button>
            <output aria-live="polite">{zoom}%</output>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={currentIndex === zoomLevels.length - 1}
              onClick={() => onZoomChange(zoomLevels[currentIndex + 1])}
            >+</button>
          </div>
          <button className="zoom-reset" type="button" disabled={zoom === 100} onClick={() => onZoomChange(100)}>Reset to 100%</button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const siteHeaderRef = useRef(null);
  const initialLocation = useMemo(() => readSiteLocation(window.location.search), []);
  const today = usePacificToday();
  const [activeTab, setActiveTab] = useState(initialLocation.tab);
  const [showChangeLog, setShowChangeLog] = useState(initialLocation.updates);
  const [destinationKey, setDestinationKey] = useState(initialLocation.destination);
  const [destinationError, setDestinationError] = useState(false);
  const destination = updateDestinations[destinationKey];
  const [zoom, setZoom] = useState(() => {
    const storedZoom = Number(window.localStorage.getItem(zoomStorageKey));
    return zoomLevels.includes(storedZoom) ? storedZoom : 100;
  });
  const isSedation = activeTab === "sedation";
  const activeTabLabel = tabs.find((tab) => tab.id === activeTab)?.label;

  useLayoutEffect(() => {
    const header = siteHeaderRef.current;
    const updateHeaderHeight = () => header.parentElement.style.setProperty("--site-header-height", `${header.offsetHeight}px`);
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    window.localStorage.setItem(zoomStorageKey, String(zoom));
  }, [zoom]);

  useEffect(() => {
    const syncView = () => {
      const location = readSiteLocation(window.location.search);
      setShowChangeLog(location.updates);
      setActiveTab(location.tab);
      setDestinationKey(location.destination);
      setDestinationError(false);
    };
    window.addEventListener("popstate", syncView);
    return () => window.removeEventListener("popstate", syncView);
  }, []);

  useEffect(() => {
    if (!destination || showChangeLog) return undefined;
    let revealFrame;
    const frame = requestAnimationFrame(() => {
      revealFrame = requestAnimationFrame(() => {
        const target = document.querySelector(destination.selector);
        if (!target) { setDestinationError(true); return; }
        // Reveal nested native foldouts before scrolling to their content.
        for (let node = target; node; node = node.parentElement) {
          if (node.matches("details")) node.open = true;
          node.getAnimations().forEach((animation) => animation.finish());
        }
        const focusTarget = target.matches("details") ? target.querySelector("summary") : target;
        target.setAttribute("data-update-arrival", destinationKey);
        focusTarget.classList.add("section-link-arrival");
        if (!focusTarget.matches("a, button, input, summary, [tabindex]")) focusTarget.tabIndex = -1;
        focusTarget.scrollIntoView({ block: "start", inline: "nearest", behavior: "instant" });
        // The Field Guide's sticky search and section tabs can cover a deep link.
        const guideTools = focusTarget.closest(".orientation-page")?.querySelector(".orientation-tools");
        if (guideTools && focusTarget.closest(".orientation-content")) {
          const overlap = guideTools.getBoundingClientRect().bottom + 8 - focusTarget.getBoundingClientRect().top;
          if (overlap > 0) window.scrollBy({ top: -overlap, behavior: "instant" });
        }
        focusTarget.focus({ preventScroll: true });
        if (destination.action === "click") target.click();
      });
    });
    return () => { cancelAnimationFrame(frame); cancelAnimationFrame(revealFrame); };
  }, [destination, destinationKey, showChangeLog]);

  const navigateChangeLog = (open) => {
    const url = new URL(window.location.href);
    url.searchParams.delete("section");
    url.searchParams.delete("tab");
    if (open) url.searchParams.set("view", "change-log");
    else url.searchParams.delete("view");
    window.history.pushState({}, "", `${url.pathname}${url.search}${url.hash}`);
    setShowChangeLog(open);
    setDestinationKey(null);
    setDestinationError(false);
    setActiveTab("home");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const navigateSection = (key, event) => {
    if (event && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    event?.preventDefault();
    const selected = updateDestinations[key];
    const url = new URL(window.location.href);
    url.searchParams.delete("view");
    url.searchParams.delete("tab");
    url.searchParams.set("section", key);
    window.history.pushState({}, "", `${url.pathname}${url.search}`);
    setShowChangeLog(false);
    setActiveTab(selected.tab);
    setDestinationKey(key);
    setDestinationError(false);
  };

  const selectTab = (tabId) => {
    if (showChangeLog || destinationKey || activeTab === "e2k" || tabId === "e2k") {
      const url = new URL(window.location.href);
      url.searchParams.delete("view");
      url.searchParams.delete("section");
      if (tabId === "e2k") url.searchParams.set("tab", tabId);
      else url.searchParams.delete("tab");
      window.history.pushState({}, "", `${url.pathname}${url.search}`);
    }
    setShowChangeLog(false);
    setDestinationKey(null);
    setDestinationError(false);
    setActiveTab(tabId);
  };

  return (
    <div className={`app-shell active-${activeTab}`}>
      <header className="site-header" ref={siteHeaderRef}>
        <div className="brand" aria-label="DSA GI Resources">
          <img className="brand-mark" src={`${import.meta.env.BASE_URL}dsa-gi-logo.png`} alt="DSA GI logo" />
          <span><strong>DSA GI</strong><small>Resources</small></span>
        </div>
        <div className="header-navigation">
          <nav className="header-updates" aria-label="Site updates">
            <a href="?view=change-log" aria-current={showChangeLog ? "page" : undefined}
              onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                navigateChangeLog(true);
              }}
            >What's New</a>
          </nav>
          <FolderTabs activeTab={activeTab} onChange={selectTab} />
        </div>
        <CompanionLinks />
        <ZoomControl zoom={zoom} onZoomChange={setZoom} />
      </header>

      <div
        className="page-zoom-surface"
        data-zoom={zoom}
        style={{ "--page-zoom": zoom / 100, "--page-zoom-width": `${10000 / zoom}%` }}
      >
        <div className="folder-sheet" key={`${showChangeLog ? "updates" : activeTab}:${destinationKey || ""}`}>
          {destinationError && <p className="section-link-status" role="status">This section could not be opened. Use the tabs above to continue.</p>}
          {showChangeLog ? <ChangeLogPage onClose={() => navigateChangeLog(false)} onOpenSection={navigateSection} /> : (
            <>
              {activeTab === "home" && <HomePage initialMonth={destination?.month} today={today} />}
              {activeTab === "sedation" && <CriteriaMatrix />}
              {activeTab === "coverage" && <CoveragePodlets />}
              {activeTab === "orientation" && <OrientationMaterials initialSection={destination?.section} />}
              {activeTab === "dtm" && <DtmPage />}
              {activeTab === "e2k" && <E2kPage milestone={e2kMilestone} daysToLaunch={daysUntil(e2kMilestone.date, today)} destinationKey={destinationKey} role={destination?.e2kRole} navigate={navigateSection} />}
            </>
          )}
        </div>

        <footer className="site-footer">
          <div><strong>DSA GI · Trust Your Gut</strong><span>{showChangeLog ? "What's New" : isSedation ? `Sedation Criteria · Revised ${POLICY_VERSION}` : activeTabLabel}</span></div>
          <p>The DSA Way · Physician-led, team-owned clinical operations.</p>
        </footer>
      </div>
    </div>
  );
}
