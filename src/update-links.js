// Stable destination keys are public URLs. Preserve keys when labels/layout change.
export const e2kRoles = { sending: "Sending clinician", receiving: "Receiving clinician" };

const e2kDestinations = {};
for (const [role, label] of Object.entries(e2kRoles)) {
  for (const [suffix, section, selector] of [["", "workflow", "#e2k-role-start"], ["-training", "training", "#e2k-learn"], ["-faq", "FAQ", "#e2k-faq"]]) {
    e2kDestinations[`e2k-${role}${suffix}`] = { label: `${label} ${section}`, tab: "e2k", e2kRole: role, selector };
  }
}

export const updateDestinations = {
  ...e2kDestinations,
  // Previously shared scheduling links now land on the clinician role chooser.
  "e2k-scheduling": { label: "E2K clinician guides", tab: "e2k", selector: "#e2k-work" },
  "e2k-scheduling-training": { label: "E2K clinician guides", tab: "e2k", selector: "#e2k-work" },
  "e2k-scheduling-faq": { label: "E2K clinician guides", tab: "e2k", selector: "#e2k-work" },
  "e2k-referring-clinician": { label: "Ask a referring clinician", tab: "e2k", e2kRole: "sending", selector: "#e2k-referring-clinician" },
  "e2k-referral-status": { label: "Check referral status", tab: "e2k", e2kRole: "sending", selector: "#e2k-referral-status" },
  "e2k-workflows": { label: "E2K workflows", tab: "e2k", selector: "#e2k-work" },
  "e2k-training": { label: "E2K training", tab: "e2k", selector: "#e2k-learn" },
  "e2k-escalations": { label: "E2K escalations", tab: "e2k", selector: "#e2k-help" },
  "e2k-faq": { label: "E2K FAQ", tab: "e2k", selector: "#e2k-faq" },
  "e2k-launch-countdown": { label: "E2K launch site and countdown", tab: "e2k", selector: "#e2k-launch-countdown" },
  "gi-holiday-party": { label: "GI Holiday Party", tab: "home", month: "2026-12", selector: '[data-calendar-art-event="gi-holiday-party"]', action: "click", opened: "#social-event-dialog" },
  "pleasanton-booking-comment": { label: "Pleasanton triage booking comment", tab: "home", month: "2026-12", selector: "#pleasanton-booking-comment" },
  "december-meeting-announcements": { label: "December department meeting announcements", tab: "home", month: "2026-12", selector: "#department-meeting-announcements" },
  "e2k-go-live": { label: "January 13 GI go-live", tab: "home", month: "2027-01", selector: '[role="gridcell"][aria-label*="E2K — GI go-live"]' },
  "bedside-egd-orders": { label: "Procedures: ICU or ER bedside EGD", tab: "orientation", section: "Procedures", selector: "#bedside-egd-orders" },
  "bedside-egd-cancellation": { label: "Communication: case request cancellation pool", tab: "orientation", section: "Communication", selector: '.pool-copy-button[data-copy-value="P WCR GI APPT"]' },
  "mash-pharmacy-referral": { label: "Referrals: MASH pharmacotherapy", tab: "orientation", section: "Services", selector: "#mash-pharmacy-referral" },
  "mash-pharmacy-pool": { label: "Communication: MASH pharmacy pool", tab: "orientation", section: "Communication", selector: '.pool-copy-button[data-copy-value="P NCAL PHARMMASLD"]' },
  "octreotide-injections": { label: "Orders: octreotide injections", tab: "orientation", section: "Orders", selector: "#octreotide-injections" },
  "remimazolam": { label: "Remimazolam criteria", tab: "sedation", selector: "#criteria-remimazolam" },
  "remimazolam-booking": { label: "Remimazolam HC booking note", tab: "sedation", selector: '[aria-controls="remimazolam-hc-booking"]', action: "click", opened: "#remimazolam-hc-booking" },
  "advanced-adenoma": { label: "Choosing Wisely: advanced adenoma", tab: "orientation", section: "Choosing Wisely", selector: '[data-workflow-image="advanced-adenoma-definition.png"]' },
  "procedures-erbe": { label: "Procedures: ERBE slides", tab: "orientation", section: "Procedures", selector: '[data-presentation-resource="erbe-settings-and-upper-emr"]' },
  "ergonomics": { label: "Ergonomics reference", tab: "orientation", section: "Ergonomics", selector: '[data-presentation-resource="gi-ergonomics"]' },
  "four-habits-video": { label: "Clinic: Four Habits video", tab: "orientation", section: "Clinic", selector: ".patient-communication-video" },
  "choosing-wisely-results": { label: "Choosing Wisely: graduation results", tab: "orientation", section: "Choosing Wisely", selector: ".cw-infographic-launch" },
  "october-meeting-notes": { label: "October 2026 meeting notes", tab: "home", month: "2026-10", selector: ".meeting-notes-card", action: "click", opened: ".meeting-notes-dialog" },
  "inbasket-coverage": { label: "In Basket Podlet Coverage", tab: "coverage", selector: ".inbasket-trigger", action: "click", opened: "#inbasket-coverage-panel" },
  "desktop-medicine": { label: "Desktop Medicine: pharmacy refill support", tab: "dtm", selector: ".dtm-hero" },
  "desktop-medicine-matrix": { label: "Desktop Medicine: medication matrix", tab: "dtm", selector: "#dtm-agreement-title" },
  "desktop-medicine-readiness": { label: "Desktop Medicine: launch requirements", tab: "dtm", selector: "#dtm-launch-note-title" },
  "pathology-workflow": { label: "MA–MD: Messages & Result Notes", tab: "orientation", section: "MA-MD", selector: ".topic-ma-results" },
  "quadriplegia-note": { label: "Operating room: quadriplegia HC note", tab: "sedation", selector: '[aria-controls="quadriplegia-hc-rationale"]', action: "click", opened: "#quadriplegia-hc-rationale" },
  "dialysis-rationale": { label: "MAC: peritoneal-dialysis location rationale", tab: "sedation", selector: '[aria-controls="peritoneal-dialysis-location"]', action: "click", opened: "#peritoneal-dialysis-location" },
  "dialysis-booking": { label: "MAC: dialysis booking and potassium note", tab: "sedation", selector: '[aria-controls="dialysis-hc-instructions"]', action: "click", opened: "#dialysis-hc-instructions" },
  "outside-kp-referrals": { label: "Referrals: Outside KP Referrals", tab: "orientation", section: "Services", selector: ".topic-services-outside" },
  "podlets": { label: "MA–MD Podlets", tab: "coverage", selector: ".site-stack" },
  "medication-holds": { label: "Sedation: medication holds", tab: "sedation", selector: ".medication-trigger", action: "click", opened: "#medication-holds-panel" },
  "september-hepatitis": { label: "September 2026: Immunotherapy-Induced Hepatitis", tab: "home", month: "2026-09", selector: '[data-calendar-resource="immunotherapy-induced-hepatitis"]' },
  "july-erbe": { label: "July 2026: ERBE presentation", tab: "home", month: "2026-07", selector: '[data-calendar-resource="erbe-settings-and-upper-emr"]' },
  "december-caring-moments": { label: "December 2026: Caring Moments presentation", tab: "home", month: "2026-12", selector: '[data-calendar-resource="caring-moments"]' },
  "september-four-habits": { label: "September 2026: Four Habits presentation", tab: "home", month: "2026-09", selector: '[data-calendar-resource="four-habits"]' },
  "choosing-wisely-age-bands": { label: "Choosing Wisely: graduation age bands", tab: "orientation", section: "Choosing Wisely", selector: ".cw-decision-section" },
  "choosing-wisely": { label: "Choosing Wisely: colonoscopy graduation", tab: "orientation", section: "Choosing Wisely", selector: ".orientation-card" },
  "pool-party": { label: "Communication: Pool Party", tab: "orientation", section: "Communication", selector: ".orientation-pool-party" },
  "email-directory": { label: "Communication: Email Directory", tab: "orientation", section: "Communication", selector: ".orientation-email-directory" },
  "walnut-creek-podlets": { label: "Walnut Creek MA–MD Podlets", tab: "coverage", selector: ".site-wcr" },
  "skills-day": { label: "Procedures: Skills Day", tab: "orientation", section: "Procedures", selector: ".orientation-skills-day" },
  "facility-directory": { label: "Contacts: KPATHS Directory Access", tab: "orientation", section: "Contacts", selector: ".topic-contact-directory" },
  "field-guide": { label: "New Physician Orientation Field Guide", tab: "orientation", section: "Schedules", selector: ".orientation-page" },
  "mac-opioids": { label: "MAC: high-dose and long-acting narcotics", tab: "sedation", selector: "#criteria-mac .criteria-contrast" },
  "pleasanton-criteria": { label: "Pleasanton exclusions", tab: "sedation", selector: "#criteria-pleasanton" },
  "sedation": { label: "Procedure Sedation Criteria", tab: "sedation", selector: "#sedation-panel" },
};

const tabs = new Set(["home", "sedation", "coverage", "orientation", "dtm", "e2k"]);

export function destinationHref(key) {
  if (!Object.hasOwn(updateDestinations, key)) throw new Error(`Unknown update destination: ${key}`);
  return `?section=${encodeURIComponent(key)}`;
}

export function readSiteLocation(search) {
  const params = new URLSearchParams(search);
  if (params.get("view") === "change-log") return { tab: "home", updates: true, destination: null };
  const key = params.get("section");
  if (Object.hasOwn(updateDestinations, key)) return { tab: updateDestinations[key].tab, updates: false, destination: key };
  return { tab: tabs.has(params.get("tab")) ? params.get("tab") : "home", updates: false, destination: null };
}

export function validateUpdateEntries(entries) {
  const ids = new Set();
  for (const entry of entries) {
    if (!entry.id || ids.has(entry.id)) throw new Error(`Duplicate/missing update id: ${entry.id}`);
    ids.add(entry.id);
    if (!Array.isArray(entry.changes) || !entry.changes.length || !Array.isArray(entry.targets) || entry.targets.length !== entry.changes.length) {
      throw new Error(`${entry.id}: every change must have a matching targets array`);
    }
    entry.targets.forEach((targets, index) => {
      if (!Array.isArray(targets) || !targets.length || new Set(targets).size !== targets.length) throw new Error(`${entry.id} change ${index}: supply unique, nonempty section targets`);
      for (const key of targets) {
        destinationHref(key);
        const destination = updateDestinations[key];
        if (!destination.label?.trim() || !tabs.has(destination.tab) || !destination.selector?.trim()) throw new Error(`${key}: supply a label, valid tab and exact section selector`);
        if (destination.month !== undefined && (!/^\d{4}-(0[1-9]|1[0-2])$/.test(destination.month))) throw new Error(`${key}: calendar month must be YYYY-MM`);
      }
    });
  }
  return entries;
}
