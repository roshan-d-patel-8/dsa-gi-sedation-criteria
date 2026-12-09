---
tags:
  - ClaudeAI
---

# Changelog

## 0.62.2 — 2026-12-09

- Correct the December Pleasanton triage announcement. Start the booking comment with PLS so schedulers can filter by the first word.

## 0.62.1 — 2026-12-09

- Move December’s Caring Moments presentation above the announcements in the calendar sidebar.

## 0.62.0 — 2026-12-09

- Update the E2K landing page and clinician guides to direct escalation issues to Ahilan and Roshan in Teams.
- Fit all six main tabs into two rows on phones and a single row on wider screens. Keep section links and Field Guide controls clear of the sticky header.
- Verified navigation, keyboard focus, the E2K copy, and sticky section links from 320 to 1440 pixels. The full visual suite stopped at the existing E2K change-log assertion.

## 0.61.1 — 2026-12-09

- Shorten the December Christmas party announcement to “Christmas. Dress your festive best.”

## 0.61.0 — 2026-12-09

- Add eight bulleted December department meeting announcements with presenter assignments. The B/C call reminder links the existing DSA GI MDs listserv, and the Pleasanton triage instructions link the site’s existing eligibility reference.
- Verified the announcement list, deep links, December placement, and Caring Moments viewer on desktop and phones. The full visual suite stopped at the existing E2K change-log assertion.

## 0.60.0 — 2026-12-09

- Add the GI Holiday Party on December 19 at 6 p.m. to the December calendar. The tree marker opens the original portrait flyer with selectable event details. Add a direct event link.
- Verified desktop hover and phone taps, complete portrait and address, December placement, dialog dismissal, and focus return at 1440, 390, and 320 pixels. The Thanksgiving event regression also passed.

## 0.59.0 — 2026-12-09

- Move DSA GI E2K go-live to January 13, 2027. Show the same Pacific-time countdown on the E2K landing page and add the update at the top of December’s announcements.
- Extend the department calendar through January 2027 and keep events, announcements and resources scoped by year and month. The existing go-live link follows the new date.
- Verified the E2K landing countdown, December launch link, January calendar marker, and Pacific midnight rollover at desktop and phone widths. The full visual suite stopped at the existing E2K change-log assertion.

## 0.58.0 — 2026-12-09

- Add Caring Moments to the December 2026 department meeting resources. The existing browser viewer opens the 16 static slides with slide 1 as the cover. Link directly to the December resource.
- Verified all 16 slide images and the embedded viewer at 1440, 390, and 320 pixels. The build, unit tests, and existing section-link checks passed. The full visual suite stopped at a pre-existing assertion against the published E2K update copy.

## 0.57.1 — 2026-12-07

- Correct the sending FAQ for the GI audience and show a de-identified Spotlight example. Move scheduling staff material to a separate internal PDF and retain the two clinician roles on the public site.

## 0.57.0 — 2026-12-07

- Split E2K into direct-link guides for sending clinicians, receiving clinicians and scheduling staff. Add seven de-identified EMR screenshot crops with a keyboard- and touch-accessible enlargement control.

## 0.56.0 — 2026-12-07

- Add the E2K tab with role-specific workflows, KP training, local escalation contacts and a referral FAQ. Align the GI go-live countdown and calendar with December 16.

## 0.55.7 — 2026-11-25

- Move the E2K GI go-live from Tuesday, December 8 to Wednesday, December 9, 2026. Update the countdown, its detail dialog, the December calendar marker, and the associated browser checks.

## 0.55.6 — 2026-11-25

- Add ICU/ER bedside EGD orders and consent to Procedure documentation, and identify the cancellation use of the existing scheduling pool. Link What’s New directly to both.
- Position Field Guide deep links below the sticky tabs. Verified the heading and both orders at desktop and phone widths, the exact clipboard address, 48 desktop links and 37 distinct phone destinations. The build and unit tests passed with one source-dependent skip.

## 0.55.5 — 2026-11-25

- Add the MASH referral SmartPhrase and pharmacy destination to Regional Services & Referrals, with a copyable address in Pool Party. Link What’s New directly to both.
- The full responsive browser suite, build and section-link checks passed (46 desktop links and 35 distinct destinations at each phone width). Unit tests passed with one source-dependent skip.

## 0.55.4 — 2026-11-25

- Document how to order octreotide and how patients schedule an injection at the Pleasanton adult injection clinic. Link What’s New directly to the instructions and make the scheduling number tap-to-call.
- The build, full responsive browser suite and section-link checks passed at 1440, 390 and 320 pixels. Unit tests passed with one unavailable source skipped.

## 0.55.3 — 2026-11-06

- Combine the prior 80–84 and ≥85 Choosing Wisely groups into one ≥80 all-patient recommendation to discontinue surveillance and screening colonoscopies, per Roshan’s explicit consolidation instruction. Keep the documentation note and both 76–79 groups.
- Use three desktop cards and add a directly linked What’s New entry; preserve the prior release history, research age groups, discussion heading and patient scripts. The matching DSA-branded PDF is updated separately on the Desktop and is not published as a site asset.
- Validation: 29 unit tests passed, one unavailable-source skip; build/diff check, PDF source parity/render, and focused local 1440/390/320 checks passed. Exhaustive local links passed 43 desktop links and 32 distinct destinations at each phone width; the 320px run required explicit instant positioning before real taps to avoid a scrolling race. Full responsive suite stopped at the previously observed unrelated mobile sedation-tooltip dismissal assertion; isolated390/320 clarification checks passed. No full-suite pass claimed.

## 0.55.2 — 2026-11-05

- Correct Choosing Wisely recommendation bands and matching text to 76–79 (both groups), 80–84, and ≥85 at Roshan’s request. Preserve the published study age groups, discussion heading and patient scripts.
- Add a dated What’s New entry linked directly to the recommendation section, and verify the exact rendered age bands.
- Validation: 29 unit tests passed, one unavailable-source skip; build/diff check, focused 1440/390/320 age-band and source-preservation checks, and exhaustive What’s New links passed (42 desktop links; 32 distinct destinations at each phone width). Full responsive suite stopped at an unrelated mobile sedation-tooltip dismissal assertion; isolated 390/320 sedation clarification checks passed, so no full-suite pass is claimed.

## 0.55.1 — 2026-11-05

- Move the E2K GI go-live countdown and its calendar milestone from November 18 to Tuesday, December 8, 2026, at Roshan’s request. Keep the compact E2K tile label and confirmed status.
- Update browser date/countdown expectations and verify the date in the tile, detail dialog and December calendar, with no November E2K marker.
- Validation: 29 unit tests passed, one unavailable-source skip; build/diff check, focused 1440/390/320 countdown/date/dialog/focus/Pacific-expiry checks, countdown density/accessibility checks and exhaustive desktop/mobile What’s New links passed. Full responsive functional checks completed; the final console gate reported the previously observed third-party compute-pressure permissions-policy diagnostic.

## 0.55.0 — 2026-10-29

- Add named section links to every existing What's New change: 27 entries, 40 bullets and 41 links. Preserve all existing copy, dates and clinical guidance. Route to exact Field Guide subsections, cards, HC notes, medication/In Basket references and correctly dated calendar resources; reveal folded content and focus/highlight the arrival.
- Add compatible `?section=...` URLs with direct-load/reload/new-tab and browser-history handling. Preserve `?view=change-log` and the compact shared-header button.
- Make direct section links required standard work in repository AGENTS/README. Both unit tests and production build reject missing, empty, duplicate or unknown destinations; add exhaustive browser link checks for desktop and phones.
- Validation: 29 unit tests passed, one unavailable-source skip; build/diff check and complete responsive regressions passed with no console errors. Focused browser checks passed all 41 published links on desktop and all 31 distinct destinations at 390/320px, including exact subsections/months, foldout/note/dialog reveal, viewport arrival, Back/Forward, direct reload, keyboard and native new-tab navigation. Original history fields verified unchanged.

## 0.54.5 — 2026-10-29

- Move all Remimazolam booking instructions inside the existing bottom HC sticky note: review/indication introduction, then numbered MAC-request and REMI-comment actions. Remove the inline three-step block and replace the prior one-line sticky text with Roshan’s exact supplied copy.
- Preserve all six inline clinical bullets, including the sigmoid/pain example, and the shared-header What’s New button. Presentation correction only; no clinical/booking rule or public practice-history addition.
- Focused desktop/390/320 checks passed exact multiline note text, absence of inline booking steps, bottom trigger, six clinical bullets, hover/focus/tap, dismissal and viewport fit. Unit tests: 25 passed, one unavailable-source skip; build/diff check passed. Full responsive functional assertions completed; its final console gate reported the previously observed compute-pressure permissions-policy diagnostic. No full-suite console pass claimed.

## 0.54.4 — 2026-10-29

- Replace the Home-only What's New banner with a compact, 44px-high link in the shared sticky header beside the tab strip. Keep it visible and clickable from Calendar, Sedation, Podlets, Field Guide and Desktop Medicine, including while scrolled.
- Retain the complete history, ?view=change-log compatibility and existing browser/return navigation. Keep header controls separate and tab labels within the available horizontal scrolling area. No public practice-update entry or operational-content change.
- Focused 1440/390/320 checks passed actual access from every tab while scrolled, header target visibility/hit testing, selected-tab visibility, exact full history, direct link and browser/return navigation. Full responsive regressions passed with no console errors; 25 unit tests passed, one unavailable-source skip; build and diff check passed.

## 0.54.3 — 2026-10-29

- Rename the public Change Log link, page heading and footer label to What's New. Move its existing full-width link above the Home countdown/calendar so it is visible without scrolling and easy to click or tap.
- Preserve the existing ?view=change-log address, browser history/return navigation and all clinician practice-update entries. This UI-only release adds no public practice update.
- Focused 1440/390/320 checks passed top-of-screen visibility, unobstructed click target, direct links, full history, browser navigation and return behavior. Full responsive browser regressions passed with no console errors; 25 unit tests passed, one unavailable-source skip; production build and diff check passed.

## 0.54.2 — 2026-10-29

- Append Roshan’s exact tightly angulated sigmoid/pain-sensitivity example to the existing Remimazolam colonoscopy-pain/MAC bullet. Preserve the three booking steps, bottom HC note and all other criteria.
- Validation: 25 unit tests passed, one unavailable-source skip; production build, diff check and full responsive browser regressions passed with no console errors.

## 0.54.1 — 2026-10-29

- Reformat Remimazolam booking into three numbered steps: staff-message Roshan for review with the indication; place a MAC case request with MAC dates offered if the patient does not accept REMI dates; start comments with REMI so schedulers can sort the depot and book REMI cases expeditiously.
- Move the existing HC sticky-note control to the bottom of the card, preserving its exact text, shared interactions and six clinical-selection bullets. Add the revised workflow to the public practice updates.
- Focused desktop/390/320 browser checks passed for exact step order, bottom placement, hover/focus/tap access, dismissal and viewport fit. Full responsive browser regressions passed with no console errors. Unit tests: 25 passed, one unavailable-source skip; production build and diff check passed.

## 0.54.0 — 2026-10-29

- Add the exact supplied advanced-adenoma PNG beside Choosing Wisely’s advanced-adenoma guidance, with accessible text and tap/click enlargement using the existing image dialog. Preserve the full image and existing graduation-results graphic. Align the adjacent definition from >10 mm to ≥10 mm, consistent with the supplied visual and USMSTF definition; surveillance intervals and graduation age thresholds remain unchanged.
- Add Tom’s ERBE Settings and Upper EMR as a Procedures subsection, sharing July 2026’s existing 22-slide resource, slide-1 cover and presentation viewer. Retain the calendar entry and unchanged slide assets; no source PowerPoint/PDF published or rendering repeated. Existing slides remain flattened static frames.
- Add dated public reference updates for Choosing Wisely and Procedures. Original image bytes/dimensions, expansion/actual-size/focus, all slide assets, both entry points, viewer controls and section search/expand behavior verified. Focused 1440/390/320 and full responsive browser suites passed with no console errors; 25 unit tests passed, one unavailable-source skip, production build and diff check passed.

## 0.53.2 — 2026-10-29

- Add a compact lavender Helpful preparatory resources box at the bottom of the ACLS workflow, with the three user-supplied study-guide, interactive practice-test and rhythm-quiz links opening in new tabs. Keep the four certification steps intact and identify resources as optional study aids alongside assigned AHA ACLS HeartCode guidance.
- Label the National CPR Association destination Study guide: its supplied page presents web content and a provider-manual PDF was not verified. No external clinical material is copied or certification equivalence implied.
- All seven workflow/resource links, bottom placement, keyboard focus containment/return and phone tap/scrolling/viewport fit passed focused desktop/mobile checks. Full browser regressions passed with no console errors; 25 unit tests passed, one unavailable-source skip, production build and diff check passed.

## 0.53.1 — 2026-10-28

- Clarify that each provider registers individually through the group enrollment link, then Heart Start CPR assigns that provider’s AHA ACLS HeartCode course.
- Add a progress-update note to the online-course step: Heart Start CPR can provide online-course progress updates after assignment to each provider. Availability does not create automatic monitoring, a public progress tracker or an extra certification step; the readiness form still follows passing.
- Preserve registration URL, fee/reimbursement, planning estimates, ED-leave guidance, test arrangements and office alternatives. Verify exact copy/step sequence, links, desktop/phone scrolling and existing unit/build/browser regressions. Focused and full browser suites passed with no console errors; 25 unit tests passed, one unavailable-source skip, production build and diff check passed.

## 0.53.0 — 2026-10-28

- Replace ACLS registration with the verified Heart Start CPR group enrollment destination from Roshan’s supplied URL Defense link. Group enrollment is on-site; retire the old required Crow Canyon selection/address. Explain group link sharing and assignment of the AHA ACLS HeartCode course as registrations arrive.
- Add department/vendor coordination of manikin drop-off date/location and optional office visits in Livermore, San Ramon, Walnut Creek or the newly opened Concord office. Retain planned daily-schedule blocks and unsupervised testing; infer no appointment or office address.
- Update the fee/reimbursement to $270 after Roshan explicitly confirmed the new enrollment-page price. Preserve the $5,000 allowance and ED-leave guidance. Label existing 2–5-hour/30-minute figures as department planning estimates; vendor’s generic ranges differ. Do not turn the listing’s November 30 date into a confirmed test appointment because its class notes say date/location TBD.
- Verify new registration URL/course sequence, delivery coordination, all four office choices, corrected price, preserved links/ED-leave table, scrolling and desktop/mobile interactions, plus unit/build/browser regressions. Focused and full browser suites passed with no console errors; 25 unit tests passed, one unavailable-source skip, production build and diff check passed.

## 0.52.2 — 2026-10-28

- Clarify immediately beneath the Crow Canyon registration address that a company representative will bring the manikin to our sites and the department will block time in each physician’s daily schedule for the test. Repeat the same source-backed statement in step 4.
- Preserve the 30-minute estimate, unsupervised-test guidance, reimbursement, ED-leave/table and concurrent Remimazolam changes. No actual appointment, schedule block, venue address or coordinator is inferred or created.
- Verify address-adjacent placement, matching final-step copy, existing links, desktop/mobile fit, scrolling, keyboard/dismissal and existing unit/build/browser regressions. Focused and full browser suites passed with no console errors; 25 unit tests passed, one unavailable-source skip, production build and diff check passed.

## 0.52.1 — 2026-10-28

- Rename the procedure card to Remimazolam. Add the existing yellow HC sticky note with the exact MAC case-request instruction.
- Require REMI as the first word in booking comments so schedulers can sort open cases and offer available REMI dates; MAC may be offered as a backup if the patient is unavailable. Preserve all existing clinical criteria.
- Local QA passed: 25 unit tests, one unavailable-source skip, production build, diff check, focused desktop/390/320 hover/keyboard/tap/dismissal and exact-copy checks, and the complete responsive browser suite with no console errors. Preserve all existing selection criteria; verify Pages and live behavior after push.

## 0.52.0 — 2026-10-28

- Add an ACLS education-leave section stating that charging 1–2 ED-leave units for the online assessment and manikin test is reasonable and expected, explicitly confirmed by Roshan as department guidance. Preserve existing cost, allowance, registration and training-time facts.
- Transcribe the supplied conversion table into accessible HTML: 8 hours→2.00 units; 4→1.00; 3→0.75; 2→0.50. Keep the confirmed guidance range distinct from arithmetic; infer no rounding rule or formal payroll code.
- Add the optional weekend-entry suggestion to avoid overlap/confusion with weekday timesheet entries; no actual timesheet entry or training date is created. Verify exact table/copy, mobile fit, scrolling, links, keyboard/dismissal and existing browser/unit/build regressions. Local focused and full browser suites passed with no console errors; 25 unit tests passed, one unavailable-source skip, production build and diff check passed.

## 0.51.2 — 2026-10-28

- Add ACLS registration substep 1b: the $280 fee is reimbursable under the $5,000 Annual Professional Allowance, per Roshan’s explicit confirmation. Link the supplied MD People portal and physician expense-report submission guide, both opening in new tabs.
- Show 2–5 hours for the online assessment and 30 minutes for the in-person manikin test, superseding the prior approximately 20-minute estimate. Preserve Crow Canyon registration selection and team-arranged final testing at one of our sites.
- Verify exact reimbursement/time copy, all four destination links, substep placement, keyboard focus, mobile scrolling/viewport fit and existing browser/unit/build regressions. Local focused and full browser suites passed with no console errors; 25 unit tests passed, one source-availability skip, production build and diff check passed. Internal policy pages were not independently read; confirmation comes from Roshan, and no other eligibility rules are added.

## 0.51.1 — 2026-10-28

- Decode the poster QR locally and link its exact Microsoft Forms destination through a clickable QR hotspot and a separate Walnut Awards nomination link. Preserve the source poster bytes. Include links in the dialog keyboard loop and retain new-tab navigation.
- Reserve separate rows for social icons and same-day milestones, keeping the November 2 lunch icon clear of Pleasanton Room 2 text on desktop and its marker on phones.
- Verify actual QR-area activation, exact popup URL, keyboard navigation, non-overlapping marker/text rectangles, full poster/copy, month isolation, dismissal/focus and desktop/phone layout. Focused checks passed at 1440/1024/390/320 and 140% app zoom; unit/build passed. Full-suite functional assertions passed, with only the known external YouTube compute-pressure diagnostic at the final console gate.

## 0.51.0 — 2026-10-28

- Add Thanksgiving Networking Lunch featuring The Walnut Awards to November 2, 2026, 12:30–1:30 PM, Oaks Conference Rooms. Preserve the concurrent Pleasanton Room 2 milestone.
- Use a lunch icon with the existing calendar hover/focus preview and click/tap dialog. Preserve the original 946×729 invitation without cropping; include the complete invitation text and QR nomination instruction as accessible text. No destination, nomination deadline, attendee or organizer inferred.
- Verify original asset bytes/dimensions, desktop preview, real phone tap, complete copy, dialog viewport fit, scrolling, dismissal/focus, month isolation, existing unit/build and browser regressions, then live deployment. All full-suite functional assertions passed; the final console gate recorded only the known external YouTube compute-pressure policy diagnostic. Focused event checks had no console errors.

## 0.50.1 — 2026-10-28

- Add registration substep 1a: choose Crow Canyon, 3 Crow Canyon Court #205, San Ramon, CA 94583, transcribed from Roshan’s supplied location screenshot. Keep the later team-arranged test at one of our sites.
- Verify the substep remains inside step 1 and preserves exact address copy, both links, dialog interaction, month isolation and desktop/phone viewport fit.

## 0.50.0 — 2026-10-28

- Add a red rounded heart/ACLS button beneath the October 29 department meeting announcement in the October 2026 calendar rail. Preserve October 14 notes and adjacent-month isolation.
- Open an accessible native dialog with four linked flow steps: registration and individual MD People reimbursement; adaptive online course/exam (2–5 hours); readiness form; team-arranged computerized manikin test at one of our sites (about 20 minutes, no instructor/supervisor).
- Use Roshan’s current highly-recommended Pleasanton / group-wide opt-in wording. Preserve the exact supplied registration and Microsoft Forms URLs, opening in new tabs.
- Validate desktop and mobile pointer activation, complete copy/link targets, keyboard focus containment, close/Escape/backdrop dismissal, focus return, scrolling, and viewport fit, alongside the existing test/build and browser regressions.

## 0.49.0 — 2026-10-23

- Add all 18 supplied Ergonomics slides under Field Guide → Ergonomics, alongside the preserved early-career ergonomic evaluation guidance. Reuse the shared presentation viewer and existing resource-card styling.
- Preserve slide order and source fonts in 2560×1440 WebP frames, with meaningful slide titles, keyboard/click/swipe navigation, fullscreen, and focus return. PowerPoint animations and hyperlinks are flattened; original PPTX/PDF and speaker notes are excluded.
- Web-render copy brings slide 2’s off-canvas question inside its original image panel and freezes the stored July 7, 2026 date. Source PowerPoint remains unchanged.
- Browser QA now waits for section entrance animations before measuring foldout touch targets, preserving the 44-pixel requirement.
- Local validation passed: 18-slide asset verifier, 25 unit tests (one source-availability skip), production build, focused desktop/390/320 viewer/search/touch/fullscreen checks, and full visual functional assertions. The final console gate recorded only the previously observed external YouTube compute-pressure diagnostic; changed UI checks were clean.
- Roshan explicitly cleared public release of all slides on October 23, resolving the slide 16 internal-use label gate. Add the October 23 Ergonomics publication mapping so its Field Guide tab/panel glows for 30 days. No calendar assignment or training-completion claim.

## 0.48.0 — 2026-10-23

- Move Conjunctions into the persistent upper-right header with a 44-pixel link target and adjacent text revealed on hover or keyboard focus. Preserve its destination and new-tab behavior; retain separate access to page zoom.
- Give Field Guide section tabs and selected panels a gold glow for published content updates within the last 30 Pacific calendar dates, with visible update dates and accessible descriptions. Dates are sourced from published practice history and expire automatically on minute/focus refresh.
- Validate 25 unit tests (one source-availability skip), production build, desktop/1024/390/320 focus/hover/new-tab/zoom/expiry checks and calendar density/date refresh. Full visual functional assertions completed; final console gate reported the previously observed external YouTube compute-pressure policy diagnostic. No new UI errors or overflow.
- Current qualifying sections: Referrals (October 9), Choosing Wisely and MA-MD (October 14), Clinic (October 19). UI-only changes and the unpublished ergonomics candidate do not reset content dates.

## 0.47.0 — 2026-10-23

- Add Omar Al-Shuwaykh’s October 22 birthday with his existing portrait, preserving the same-day happy hour. Date supplied by Roshan on October 23; no birth year recorded.
- Mark the current Pacific date with a blue outline, highlighted date number, visible Today label, and accessible current-date designation. Reuse the existing minute/focus refresh so the marker follows date changes.
- Validate local and live desktop/mobile calendar interactions, Pacific midnight rollover, adjacent months, production build, and existing regressions. Excluded from clinician practice history.

## 0.46.0 — 2026-10-21

- Add a chicklet-style app icon on the Calendar page, between the calendar and the Change Log portal, linking to the password-gated DSA GI Conjunctions companion site (opens in a new tab) with an accessible description, hover/focus states, and a data-driven companion-site list for future tiles.
- Verify unit suite, production build, desktop/mobile layout, and live deployment. No clinical content or calendar data changed; excluded from the clinician practice history.

## 0.45.0 — 2026-10-19

- Add “The Four Habits (featuring Habit Zero!)” (3:39) under Field Guide → Clinic → Patient communication: The Four Habits and as a companion immediately below September 2026’s existing Four Habits deck.
- Reuse one video definition and responsive, privacy-enhanced YouTube player with a direct watch link; preserve all existing slides, navigation and month boundaries.
- Verify both placements, foldout/search access, desktop/mobile/zoom layouts, existing presentation controls, and local/live regressions. Public embedding and deployment explicitly authorized by Roshan.

## 0.44.2 — 2026-10-18

- Correct Anish Patel's birthday from October 14 to October 17 at Roshan's request, preserving Erina Foster's birthday on the same date.
- Verify calendar placement, both birthday markers, portrait loading, and desktop/mobile birthday-card dismissal and focus return.

## 0.44.1 — 2026-10-16

- Move the 2026 TPMG POS and JAMM Survey deadline from October 16 to October 21 in the calendar and countdown, keeping countdowns in date order.
- Highlight the revised deadline with a red dot on the survey tile and calendar marker, plus readable deadline-update text in the details.
- Verify desktop/mobile date placement, survey destination, highlight, countdown expiry, and existing site regressions.

## 0.44.0 — 2026-10-14

- Add a visible dated yellow Desktop Medicine launch note with the supplied readiness requirements, qualified operational impact, and feedback email.
- Keep the three source sections readable on desktop and phone screens; retain the source’s unfinished feedback lead-in without inventing requested fields or links.

## 0.43.1 — 2026-10-14

- Move the quadriplegia dysautonomia rationale into the existing yellow HC sticky-note control, preserving the transfer criterion.
- Use Roshan’s exact dated wording, attributing the rationale to some anesthesiologists and specifying dysautonomia (HTN).
- Persist the reusable HC-note convention in the repository and clarify the existing clinician history entry without adding a formatting-only item.

## 0.43.0 — 2026-10-14

- Replace the Choosing Wisely banner with the supplied January–September 2026 image: 281 patients graduated and 56 procedure units freed. Update accessible description and expanded caption together.
- Preserve the original PNG in the vault archive and publish an optimized, uncropped WebP at the original 5504×3072 dimensions.
- Show all eight October 14 meeting highlights inline in four groups, with direct links and expandable context; retain the complete notes dialog.
- Verify image fidelity, captions, inline content, full source notes, links and responsive interactions.

## 0.42.0 — 2026-10-14

- Add the complete October 14 Department Meeting Notes to the October Calendar announcements/department meeting area.
- Retain all supplied TPIP, administrative, initiative and OR-reminder copy and exact Forms/education links.
- Add hover/keyboard/tap sticky notes for optional alternative TPIPs and the OR consent context, with a readable native notes dialog.
- Verify source copy, October ownership, links, notes, dismissal/focus, and desktop/phone layouts.

## 0.41.1 — 2026-10-14

- Rename the primary orientation navigation tab to “03 Field Guide”, retaining its stable identity and content-sized width.
- Preserve source headings and all Field Guide material; update existing browser selectors.
- Exclude this navigation-only change from the clinician practice history.

## 0.41.0 — 2026-10-14

- Add Omar Al-Shuwaykh and Aysha Aslam as a standalone two-physician In Basket coverage group, using their existing portraits.
- Preserve all prior coverage groups and main MA-MD assignments; the reference now contains ten groups and 26 clinicians (23 physicians and three PAs).
- Update the clinician practice history and verify group membership, portrait loading, interaction, and responsive layout.

## 0.40.3 — 2026-10-14

- Show complete primary-tab labels by preventing flex compression and allowing long labels to wrap within the viewport.
- Remove ellipsis and legacy minimum widths while retaining the compact numbered Podlets tab.
- Verify complete labels, navigation, and desktop/mobile/zoom layouts. No clinician practice-history entry: presentation only.

## 0.40.2 — 2026-10-14

- Shorten the primary coverage navigation label to “Podlets” while retaining “02”.
- Size the tab to its content and tighten its number-to-label gap across screen sizes.
- Preserve the coverage page heading, assignments, and interactions. No clinician practice-history entry: presentation only.

## 0.40.1 — 2026-10-14

- Separate the public clinician-facing practice history from the technical release log.
- Curate substantive clinical guidance, workflow/coverage changes, and practice references; omit interface, formatting, QA, and release details.
- Document the editorial rule for future updates and verify content, chronology, navigation, and desktop/mobile layouts.

## 0.40.0 — 2026-10-14

- Add a Desktop Medicine primary tab with an October 14 Phase I go-live bulletin, workflow responsibilities, and explicit out-of-scope boundaries.
- Publish the 54 actionable entries from the supplied working pharmacy agreement across IBD, liver, anti-diarrhea/IBS, GERD/nausea, and constipation groups.
- Preserve unspecified source fields, exclude the unresolved `TCA's?` worksheet marker because TCAs are explicitly outside Phase I, and keep the source files outside the public build.
- Verify the five-tab navigation, agreement data, desktop and narrow-phone layouts, keyboard access, build, and existing site regressions.

## 0.39.0 — 2026-10-14

- Add the complete “MD-MA QuickAction protocol for procedure path results” under Orientation → MA-MD → Messages & Result Notes.
- Preserve all 37 nonempty source paragraphs and five original screenshots, with structured colonoscopy, EGD, and TURN instructions, MD/MA roles, numbered steps, and a highlighted PROMPT reminder.
- Add click/tap screenshot enlargement with actual-size viewing, keyboard access, Escape/close/backdrop dismissal, and focus return.
- Verify verbatim source content, original screenshot bytes, search and Expand all behavior, responsive layouts, and existing site regressions.

## 0.38.3 — 2026-10-14

- Move the existing peritoneal-dialysis booking comment and HD/PD STAT potassium reminder into a small HC sticky-note icon beside the blue question mark.
- Preserve the exact instructions and expose them on hover, keyboard focus, and tap, with Escape and outside-tap dismissal.
- Verify both controls and complete copy on desktop and narrow phone screens, plus existing site regressions.

## 0.38.2 — 2026-10-14

- Add dysautonomia risk to the quadriplegia operating-room rationale.
- Bold the Antioch-only peritoneal-dialysis requirement and explain the admit-bay/antibiotic preparation constraint through a blue question-mark control.
- Ask clinicians to state “Patient is on peritoneal dialysis” in booking comments so schedulers recognize the Antioch restriction.
- Verify hover, keyboard, touch, dismissal, viewport fit, and existing site/clinical regressions.

## 0.38.1 — 2026-10-12

- Correct the narrow-screen page order so countdown tiles appear above the calendar, followed by announcements and meeting resources.
- Align document and keyboard order with the mobile layout while preserving the desktop calendar and right rail arrangement.
- Verify mobile ordering, desktop placement, tile details, keyboard/touch access, zoom, expiry, and existing site regressions.

## 0.38.0 — 2026-10-12

- Replace the Home icon with a calendar icon and Calendar navigation label.
- Move countdowns beside the calendar, above announcements, as compact color-coded square tiles with pixel digits and short labels.
- Reveal full milestone titles, dates, and days remaining on hover/focus or in a tap-open detail card; retain the survey destination in that card.
- Tighten calendar spacing, wrap tiles on phones, and preserve Pacific-date refresh, completed-event calendar history, monthly resources, page zoom, and clinical content.
- Verify desktop/mobile layout, hover, keyboard/touch details, dismissal/focus return, survey link, zoom, expiry, and existing site regressions.

## 0.37.1 — 2026-10-09

- Correct the Field Guide section 5 navigation label from Services to Referrals so it matches the regional, subspecialist, and outside-referral content.
- Preserve the source heading, existing foldout titles and content, stable section identity, accessibility relationships, search, and keyboard navigation.
- Verify the exact label, referral content, desktop/mobile behavior, build, and existing site regressions.

## 0.37.0 — 2026-10-09

- Add a Home-only Change Log link immediately below the 2026 calendar and before the global footer.
- Open a dedicated, newest-first release history generated from this maintained changelog, with dated cards and Added, Corrected, or Removed labels.
- Preserve browser back/forward navigation, primary-tab navigation, page zoom, accessible links, and responsive desktop/touch layouts.
- Verify the complete release history, newest entry, return navigation, direct-link loading, viewport fit, and existing site regressions.

## 0.36.0 — 2026-10-09

- Add an Outside KP Referrals foldout beside Regional Services & Referrals and DSA GI Subspecialists in the Services field-guide section.
- Publish the source-supplied KP transplant coordinator alphabet routing, Mayo Clinic Arizona coverage hours, and UCSF Hepatology & Liver Transplant Clinic contacts with tap-to-call primary and secondary numbers.
- Preserve the original HTML attachment outside the public build, label the October 2026 Suk Seo provenance, and omit its ambiguous duplicate transfer instruction in favor of the task's explicit primary-contact wording.
- Verify exact copy, phone links, accordion behavior, desktop/mobile layout, search/fold controls, and existing site regressions.

## 0.35.0 — 2026-10-07

- Add a folding-map Expand all / Collapse all button to each orientation section header, opening or closing every nested foldout in the active section.
- Synchronize its label with individual foldout changes, section navigation, and search reveals; disable it for the already fully visible Choosing Wisely section.
- Verify all 12 sections on desktop and touch, keyboard activation, mixed states, responsive layout, search, and existing site regressions.

## 0.34.2 — 2026-10-07

- Compact the In Basket coverage header, portraits, rows, card padding, and gaps to show the full reference without scrolling at tested desktop and phone sizes.
- Use three independent group columns on desktop and two on phones, with a compact shared PA card; preserve all nine groups, 24 clinicians, member order, and full names.
- Keep the medication reference styling isolated and verify close, touch, focus return, and reopening.

## 0.34.1 — 2026-10-07

- Remove transferred Tom Haddad from active In Basket coverage and the main MA–MD Podlets roster.
- Retain Aysha Aslam as the standalone provider in her existing Podlets row.
- Preserve nine unnumbered In Basket groups with 24 clinicians (21 physicians, three PAs) and verify desktop/touch membership, portraits, and dismissal.

## 0.34.0 — 2026-10-07

- Add the Medication holds (DOAC/Diabetes meds) pill button below the sedation review date.
- Group all screenshot-provided blood-thinner and diabetes medications by hold interval, retaining the supplied skipped-dose counts.
- Add hover/focus preview and click/tap modal with scrollable mobile layout, Escape/backdrop/close dismissal, focus return, and keyboard isolation.
- Verify exact source copy, desktop/mobile layout, 140% page zoom, and existing site regressions.

## 0.33.2 — 2026-10-07

- Correct In Basket Podlet Coverage so each original column is an independent, unnumbered group: eight physician groups and one PA group.
- Preserve all 25 clinicians, per-column order, portraits, and dismissal behavior; omit empty placeholders.
- Verify exact group membership and separate card boundaries on desktop and touch layouts.

## 0.33.1 — 2026-10-07

- Fix the In Basket Podlet Coverage window reopening when X, Escape, or the backdrop returns focus to its trigger.
- Preserve hover, keyboard focus, tap/click reopening, existing visuals, and the source coverage snapshot.
- Add desktop and touch regression checks that wait past focus restoration and verify dismissal remains closed.

## 0.33.0 — 2026-10-06

- Added an accessible In Basket Podlet Coverage reference with the five supplied clinician groups, physician portraits, and desktop hover/keyboard plus mobile tap behavior.
- Added Aysha Aslam's sourced portrait to the existing Tom Haddad → Aysha transition row.

## 0.32.8 — 2026-10-06

- Corrected the TPMG POS and JAMM Survey countdown to use the direct survey URL from the original sender email instead of the Outlook mobile-signature link from the forwarded message.

## 0.32.7 — 2026-10-06

- Added an October 16, 2026 countdown and calendar marker for the 2026 TPMG POS and JAMM Survey.
- Linked the countdown card to the user-supplied survey URL with a clear external-action cue and keyboard-visible focus state.
- Expanded browser coverage for deadline ordering, automatic expiry, link destination, and external-tab behavior.

## 0.32.6 — 2026-10-04

- Open the 2026 calendar to the current month in America/Los_Angeles on each visit.
- Render calendar hover and keyboard-focus previews outside the zoomed page, clamp them within the viewport, and reposition them on scrolling, resizing, and image loading.
- Apply the placement fix to welcome, social-event, birthday, and milestone cards while retaining tap-open dialogs.
- Update browser coverage for the current-month default and viewport bounds of clinical-day previews.

## 0.32.5 — 2026-10-04

- Added gold star calendar markers for Omar Al-Shuwaykh's first clinical day on August 31, 2026, and Aysha Aslam's first clinical day on October 5, 2026.
- Display the supplied welcome artwork in desktop hover/focus previews and tap-open event dialogs, preserving the full image aspect ratio.
- Reused event dismissal, focus return, and mobile layout; retained Aysha's September 28 onboarding milestone.
- Added browser regression coverage for both dates, star icons, welcome image dimensions, and dialog dismissal.

## 0.32.4 — 2026-10-04

- Automatically hide countdown cards with zero or negative days remaining while preserving their calendar entries.
- Reflow the desktop strip to fill the available width with the remaining cards and refresh the Pacific date each minute and when the window regains focus.
- Update countdown browser assertions to check the upcoming dates and positive values instead of a fixed six-card count.

## 0.32.3 — 2026-09-30

- Replaced the mobile calendar event's focus-only infographic preview with an explicit tap-open event dialog so iPhone and other touch browsers can reliably display the artwork.
- Added modal focus isolation, Escape/backdrop/close-button dismissal, focus return, viewport-safe mobile layout, and retained the desktop hover preview.
- Replaced the previous programmatic-focus mobile check with a real pointer click and assertions for the visible dialog, full infographic dimensions, event copy, viewport fit, dismissal, and focus return.

## 0.32.2 — 2026-09-30

- Added the October 22 DSA GI Monthly Happy Hour to the Home calendar with its 5:30–6:00 PM arrival window and Bare Bottle Brewery location.
- Added a new 1672×941 event infographic and reused the established accessible cocktail-marker tooltip on desktop and mobile.
- Added browser coverage for the event date, exact accessible details, infographic dimensions, tooltip content, and viewport fit.

## 0.32.1 — 2026-09-26

- Removed the completed Tom Haddad last-on-site countdown card and its calendar marker.
- Removed the “Countdowns!” heading so the Home tab opens directly on the remaining milestone cards.
- Updated desktop and mobile browser checks for the six-card strip and removed milestone.

## 0.32.0 — 2026-09-26

- Added the 15-slide Immunotherapy-Induced Hepatitis deck to September 2026 Department meeting resources with its September 21 Topic Based Discussion date.
- Published faithful 2560×1440 static frames while excluding the forwarded email, source PowerPoint, temporary PDF, speaker notes, and notes-only external hyperlink.
- Expanded desktop and mobile browser coverage for both September resource cards, the new viewer, navigation, fullscreen, focus return, image fidelity, and month isolation.

## 0.31.0 — 2026-09-11

- Added the 22-slide ERBE Settings and Upper EMR deck exclusively to the July 2026 Department meeting resources section.
- Preserved the deck's intended Aptos and Google Sans typography and restored static poster frames for four video-bearing slides; the source PowerPoint, temporary PDF, embedded videos, external hyperlinks, and timing behavior are not published.
- Added desktop and mobile browser coverage for July ownership, June/August isolation, slide navigation, touch swiping, fullscreen, focus return, and 2560×1440 asset fidelity.

## 0.30.1 — 2026-09-11

- Replaced the mobile birthday hover tooltip with a polished tap-open bottom sheet that keeps the portrait, date, and greeting within the viewport.
- Added a dimmed backdrop, explicit close control, outside-tap and Escape dismissal, scroll locking, modal focus isolation, and focus return to the selected cupcake.
- Preserved the compact desktop hover/focus preview while adding a full birthday card on click, with expanded desktop/mobile interaction and geometry coverage.

## 0.30.0 — 2026-09-11

- Expanded the Home calendar from September–December to the complete January–December 2026 year while keeping September as the opening month.
- Added eight vault-verified January–August DSA GI physician birthdays with their existing portraits; January–March correctly remain birthday-free because no physician birthdays are recorded for those months.
- Added browser coverage for backward navigation through every earlier month, the January boundary, monthly birthday counts, and an early-year portrait tooltip.

## 0.29.2 — 2026-09-11

- Enlarged and optically tightened the numbered primary-tab labels so their typography better fills the available tab space while preserving the existing folder-tab design.
- Added desktop and mobile browser checks for the Podlets tab's minimum label size and overflow-free rendering.

## 0.29.1 — 2026-09-11

- Added Erina Foster's October 17 birthday to the Home calendar using her existing portrait and the established cupcake hover, focus, and tap interaction.
- Added source-integrity and browser coverage for the October 17 date, accessible label, portrait load, and October birthday count.

## 0.29.0 — 2026-09-11

- Added a month-aware Department meeting resources library beside the calendar, with The Four Habits assigned only to September 2026.
- Added a native 19-slide viewer with click, keyboard, and touch navigation; progress feedback; an accessible modal; and browser fullscreen with an in-page fallback.
- Rendered the PowerPoint-native final slide frames at 2560×1440 with embedded Selawik and Source Sans Pro fonts; the original PowerPoint file is not published, and build/browser coverage now checks image fidelity, month isolation, desktop/mobile behavior, focus return, and fullscreen.

## 0.28.1 — 2026-09-09

- Restored Choosing Wisely to its original fully open campaign layout, removing the eight accordion wrappers introduced in version 0.26.0.
- Preserved the complete Choosing Wisely content, bold Smartphrases, expandable infographic, and new search highlighting.
- Kept nested accordions unchanged across the other eleven Field Guide sections.

## 0.28.0 — 2026-09-09

- Added visible, case-insensitive highlighting for every literal Field Guide search match in the active section, section tab, and section heading.
- Automatically opens only the nested accordion branches containing a matching term and brings the first hit into view so filtered results are immediately readable.
- Clearing the search removes all highlights and restores the Field Guide's normal collapsed accordion state.

## 0.27.0 — 2026-09-09

- Added a persistent Zoom control in the upper-right of the global header, available from every primary page.
- Added 90%, 100%, 110%, 125%, and 140% levels with zoom-in, zoom-out, reset, keyboard dismissal, and saved preference support.
- Kept the control itself fixed-size and outside the zoomed content surface so the page reflows without introducing horizontal scrolling on desktop or mobile.

## 0.26.0 — 2026-09-09

- Extended the nested accordion system to every Field Guide tab while preserving all source content and existing interactive tools.
- Added topic-specific folds for Schedules, Contacts, Services, Clinic, Orders, OR workflow, Ergonomics, MA-MD Partnership, and Choosing Wisely; existing Communication, People, and Procedures folds remain intact.
- Added full-guide regression coverage for collapsed defaults, keyboard expansion, source-text preservation, and mobile accordion layout.

## 0.25.0 — 2026-09-09

- Reorganized every item in Communication into three collapsed nested accordions: Email Directory, Secure Channels, and Pool Party.
- Consolidated every email address found across the Field Guide into Email Directory, including the centralized physician schedule and time-off request mailbox.
- Added one-click clipboard controls for both email addresses and responsive stacked rows that keep those controls visible on mobile.

## 0.24.0 — 2026-09-09

- Added a nested Pool Party accordion beneath Communication with all nine normalized Health Connect pool addresses and their Field Guide uses.
- Added an individual clipboard button and visible confirmation state for every pool, plus the source warning that the three infusion RN destinations are reference-only.
- Added desktop and mobile browser coverage for accordion behavior, table completeness, exact copy output, and responsive access to every row.

## 0.23.1 — 2026-09-09

- Fixed Tom's September 10 farewell hover card being clipped at the calendar's top boundary after the announcements-rail layout change.
- Preserved the rounded calendar shell while allowing image-rich calendar overlays to extend beyond it, with a focused browser regression check.

## 0.23.0 — 2026-09-09

- Added the video’s nine published chapter markers beside the embedded Skills Day player, from Variceal banding through Trapezoid basket.
- Made every timestamp a direct YouTube hyperlink while keeping ordinary clicks in the Field Guide by jumping the embedded player to the selected chapter.
- Added visible current-chapter feedback and desktop/mobile browser coverage for chapter text, source timestamps, links, layout, and in-place playback.

## 0.22.0 — 2026-09-09

- Added a month-aware Announcements rail to the right of the desktop calendar with a stacked responsive layout on smaller screens.
- Added September reminders for the September 14 Desktop Medicine pharmacy authorization deadline and the November 5, 6–8 PM NCAL GI TPIP makeup.
- Added browser coverage for announcement content, dates, month navigation, responsive positioning, and the empty state in later months.

## 0.21.0 — 2026-09-09

- Moved Skills Day from People to Procedures while preserving the privacy-enhanced YouTube embed and direct video link.
- Converted Procedures into four nested keyboard-accessible foldouts for appointment types, sedation and flex-sig routing, documentation, and Skills Day.
- Added desktop and mobile browser coverage for the new location, collapsed defaults, arrow controls, retained procedure content, and video behavior.

## 0.20.1 — 2026-09-09

- Removed the standalone Medication holds card from the Procedure Sedation Criteria tab.
- Rebalanced the reference layout to six cards and added browser coverage confirming that the removed card and POM guidance label no longer render.

## 0.20.0 — 2026-09-09

- Added a dedicated cocktail marker to September 10 for Tom's Farewell Happy Hour without adding the social event to the countdown strip.
- Added an image-rich hover, keyboard-focus, and tap card using the supplied farewell artwork, date, Barebottle Brewing Co., and Walnut Creek Taproom & Kitchen details.
- Added desktop/mobile browser checks for the calendar date, cocktail marker, full event text, source-artwork dimensions, and responsive tooltip behavior.

## 0.19.0 — 2026-09-09

- Added the January–July 2026 Choosing Wisely graduation infographic as a proportional thumbnail in the Choosing Wisely panel header.
- Added an accessible full-size lightbox with mouse, keyboard, Escape, close-button, and backdrop interactions.
- Added desktop/mobile browser checks for source-image fidelity, responsive thumbnail sizing, expanded image display, and close behavior.

## 0.18.2 — 2026-09-09

- Replaced Natalie with Martha in the Walnut Creek Pod 03 MA roster.
- Added browser coverage confirming Martha appears in the intended podlet and Natalie no longer appears anywhere in the MA-MD Podlets view.

## 0.18.1 — 2026-09-09

- Added Roshan Patel's November 21 birthday to the Home calendar using his existing portrait and the cupcake hover/focus interaction.
- Kept the ten colleague birthdays vault-verified while explicitly recording Roshan's date as user-supplied.
- Updated November browser coverage to require all four birthday markers and Roshan's birthday label.

## 0.18.0 — 2026-09-09

- Converted the People section's Walnut Creek, Deer Valley, and departmentwide groups into nested native foldouts with visible arrow controls and keyboard support.
- Added a full-width Skills Day foldout with a responsive, privacy-enhanced embed of “DSA GI Skills Day 2025” and a direct YouTube link.
- Added desktop and mobile browser checks for accordion behavior, retained directory content, embed metadata, and responsive width.

## 0.17.1 — 2026-09-09

- Added door code 7343 for the additional DRV office space to the Field Guide's People section.
- Added a browser regression check for the complete Deer Valley door-code line.

## 0.17.0 — 2026-09-09

- Added cupcake-and-candle birthday markers to the September–December Home calendar for 10 DSA Gastroenterology colleagues identified from their vault contact cards.
- Added portrait birthday cards reading “Happy Birthday, Name!” on hover, keyboard focus, or tap.
- Preserved operational milestones on dates that also contain birthdays, including September 28.
- Added source-integrity tests that verify every birthday against the colleague's Markdown card, DSA Gastroenterology role, and matched portrait.
- Added desktop/mobile browser checks for birthday counts, portraits, accessible interactions, and the celebratory calendar treatment.

## 0.16.0 — 2026-09-09

- Added a dedicated Choosing Wisely Field Guide section immediately after Procedures.
- Preserved all non-checkboxed content from the four-page GI Choosing Wisely TPIP consensus presentation, including age-based recommendations, risk/benefit scripting, patient-facing copy, procedural-note language, and the PROMPT outreach letter.
- Elevated `DSAGIGRADNOTE`, `DSAGIGRADLETTER`, `DSAGIGRADMA`, and `DSAGIGRADDC` in a prominent SmartPhrase panel.
- Omitted the presentation's four checkbox-status lines as requested.
- Added responsive decision cards and browser checks for source completeness, SmartPhrase emphasis, omission rules, the UCSF ePrognosis link, section count, and mobile layout.

## 0.15.0 — 2026-09-09

- Removed the redundant “Rest of 2026” title, date-range label, and duplicate monthly milestone sidebar.
- Centered one prominent month label immediately above a full-width calendar grid.
- Increased the month, weekday, date, and event typography for faster scanning.
- Kept event names readable in desktop cells and added large hover, keyboard-focus, and tap details for constrained screens.
- Expanded browser QA to enforce the simplified labels, month-specific event counts, minimum font sizes, and desktop/mobile tooltip behavior.

## 0.14.2 — 2026-09-09

- Corrected Tom Haddad's last on-site day from Friday, September 18 to Thursday, September 17, 2026.
- Moved the corresponding Home countdown and September calendar marker to the corrected date.
- Added browser checks confirming the milestone appears on September 17 and no longer appears on September 18.

## 0.14.1 — 2026-09-09

- Removed the complete orientation hero/banner area, including the oversized field-guide heading, description, and operational-reference strip.
- Kept an accessible screen-reader-only page title while moving the search and section tabs to the top of the orientation view.
- Increased orientation subtab title text to 14px, descriptors to 10px, and section numbers to 10.5px.
- Increased subtab height and mobile width so larger labels wrap cleanly without truncation.
- Added browser regression checks for banner removal and minimum subtab typography sizes.

## 0.14.0 — 2026-09-09

- Removed the Sheikah Slate attribution from the public Home page.
- Added a navigable September–December 2026 calendar beneath the countdown strip.
- Marked countdown milestones on their calendar dates and added a month-specific milestone summary.
- Added Previous/Next controls, disabled September/December boundaries, keyboard navigation, accessible month grids, and responsive mobile treatment.
- Expanded browser QA to traverse all four remaining months and verify event counts, calendar boundaries, and the absence of the removed attribution.

## 0.13.1 — 2026-09-09

- Removed the oversized Home-page hero, descriptive lede, and separate source card.
- Replaced “What is approaching.” with the compact header “Countdowns!” and an inline “Sheikah Slate · As of Sep 8, 2026” reference.
- Moved the countdown cards directly beneath the site tabs to prioritize operational information above decorative copy.

## 0.13.0 — 2026-09-09

- Added a new primary Home tab with a blue house icon and made it the default landing view.
- Added a seven-card countdown strip sourced from the Sheikah Slate's September 8 countdown section.
- Made countdown values update automatically against the current Pacific date while preserving the Slate's labels, dates, priority colors, and confirmed E2K status.
- Added desktop and mobile browser checks for the Home tab, countdown content, tab state, and small-screen horizontal scrolling.
- Brought the existing podlet portrait regression count in line with Omar Al-Shuwaykh's previously added portrait.

## 0.12.4 — 2026-08-29

- Added a "best viewed on desktop rather than mobile" note to the KPATHS facility-directory link.

## 0.12.3 — 2026-08-29

- Expanded the KPATHS facility-directory access note: reachable from a KP device on site or via GlobalProtect offsite.

## 0.12.2 — 2026-08-29

- Updated the orientation tab eyebrow's source-material year from "GI Orientation 2024" to "GI Orientation 2026".

## 0.12.1 — 2026-08-29

- Added the KPATHS Facility Information directory link in parentheses directly under the "Helpful Phone Numbers" heading in orientation Section 4 (Contacts), noted as accessible only from a KP device.

## 0.12.0 — 2026-08-29

- Replaced the top-left brand mark (the three-bar CSS glyph) with the official DSA GI "Trust Your Gut" logo, served as `public/dsa-gi-logo.png` (180×180, downscaled from the Propaganda master). The mark keeps its 36px rounded frame and −2° tilt, with a subtle navy ring instead of the solid navy background.

## 0.11.1 — 2026-08-29

- Removed the orientation header stat strip (reference-section count / source edition / live search) and its styles; the heading column now spans full width.

## 0.11.0 — 2026-08-29

- Renamed the site from "DSA GI Sedation Criteria" to "DSA GI Resources" — browser-tab title, header brand ("DSA GI · Resources"), meta description, and README. The name now reflects all three tabs rather than the sedation tab alone. The repository slug and public URL are unchanged so existing links keep working.

## 0.10.5 — 2026-08-29

- Added Omar Al-Shuwaykh's portrait to the Deer Valley Pod 3 roster (144×173 webp from his vault contact-card photo), replacing the "OA" initials avatar. The "New" tag is unchanged.

## 0.10.4 — 2026-08-27

- Clarified the MAC ESRD criterion: peritoneal-dialysis cases must be booked at Antioch only, not Walnut Creek.
- Added the requirement for a STAT potassium order for every hemodialysis and peritoneal-dialysis patient.
- Updated the preserved policy source, routing advisories, and regression checks together.

## 0.10.3 — 2026-08-27

- Added the black “next review date February 2027” label to the upper-right of the Procedure Sedation Criteria header.

## 0.10.2 — 2026-08-26

- Replaced every paragraph wrapper inside orientation list items with a true inline text span so markers and first-line text share one browser-independent line box.
- Expanded browser QA across all 11 orientation sections to reject any remaining list-item paragraph wrappers.

## 0.10.1 — 2026-08-26

- Removed list-marker gaps by keeping bullets and numbered labels on the same line as their text at every nesting level.
- Bolded colon-delimited labels at the start of orientation lines while preserving the supplied wording and links.
- Grouped management roles and contact details into Walnut Creek, Deer Valley, Dublin, and departmentwide panels.
- Added browser checks for list alignment, label emphasis, site grouping, and cross-site content separation.

## 0.10.0 — 2026-08-26

- Replaced orientation quick-jump links and the long 11-section document stack with a true accessible sub-tab interface that displays one section at a time.
- Increased orientation body copy from 11.5px to 15.25px on desktop and 14.25px on mobile.
- Added six section-specific color systems and reformatted top-level lists, facts, warnings, and subheadings as colored cards and callouts.
- Preserved guide-wide search by filtering the section tabs and automatically presenting the first matching section.
- Added arrow, Home, and End keyboard navigation across the orientation sub-tabs.

## 0.9.0 — 2026-08-26

- Added New Physician Orientation Materials as a third folder tab.
- Preserved the full supplied GI Orientation 2024 text across 11 collapsible reference sections.
- Added guide search, section quick jumps, keyboard tab navigation, responsive layouts, and internal-detail markers.
- Excluded two HealthConnect screenshots because they display patient names.
- Published the complete text after explicit public-visibility authorization on 2026-08-26; the two HealthConnect screenshots remain excluded because they display patient names.

## 0.8.0 — 2026-08-17

- Removed the redundant Coverage Rhythm footer from every pod.
- Moved MA workday, float, and coverage details into hover and keyboard-focus tooltips on MA Responsible chips.
- Kept coverage-only MAs within the MA Responsible block so every assignment remains visible while each panel uses less space.

## 0.7.1 — 2026-08-17

- Renamed the second tab and page to DSA GI MA-MD Podlets so the title matches the represented scope.

## 0.7.0 — 2026-08-17

- Reframed the site as a file-folder interface with two clickable top tabs.
- Preserved the Procedure Sedation Criteria matrix as tab 01.
- Added DSA GI MA-MD Podlets as tab 02 with DRV and WCR pod cards.
- Expanded screenshot abbreviations into vault-verified provider names.
- Added 23 optimized local physician portraits and branded initial medallions for providers without vault portraits.
- Labeled the podlet roster broadly as 2026 assignments and omitted the empty DRV Pod 4.
- Published the expanded roster, workday patterns, assignments, and portraits after explicit public-visibility authorization.

## 0.6.2 — 2026-08-17

- Removed the explanatory sentence beside the criteria-matrix heading and collapsed the unused heading space.

## 0.6.1 — 2026-08-17

- Removed the undefined exactly-four-tablets-per-day boundary callout from the MAC opioid comparison.

## 0.6.0 — 2026-08-17

- Removed the interactive Navigator and all tab and filter buttons.
- Made the Criteria Matrix the sole page.
- Integrated the POM naltrexone medication guide as card 07.
- Repacked the reference into balanced desktop columns and ordered responsive grids to reduce scrolling.

## 0.5.0 — 2026-08-17

- Added an immediate BMI-to-sedation signal inside Procedure Coordinates with a visible BMI → route relationship.
- Exposed the provisional BMI route in the result panel as soon as procedure and BMI are available, without waiting for location.
- Added a specific procedure prompt when BMI is entered first because EGD, colonoscopy, and TURNS use different thresholds.
- Added engine and browser regression tests for the reported BMI 80 scenario.

## 0.4.1 — 2026-08-17

- Repaired the Navigator step-card grid after the taller opioid comparison disrupted its compact tile rhythm.
- Allowed Step 05 to span two layout tracks so Step 06 can rise beneath Step 04 and Steps 07–08 realign cleanly.
- Preserved the original sequential single-column layout on mobile.
- Added browser geometry assertions to prevent the desktop spacing regression from returning.

## 0.4.0 — 2026-08-17

- Replaced the flat opioid selector with a two-lane visual contrast between lower-dose short-acting use and high-dose or long-acting use.
- Added explicit Moderate Sedation and MAC + Remimazolam visual signals in both the Navigator and Criteria Matrix.
- Preserved exactly four short-acting tablets per day as a separate policy-boundary review state.
- Added routing tests for the moderate-sedation lane and all five heavy-hitter opioid choices.

## 0.3.1 — 2026-08-17

- Restored the complete high-dose and long-acting narcotic MAC criteria in the Criteria Matrix.
- Added the same opioid routing details beside the Navigator medication choices.
- Added browser assertions to prevent these five supplied details from being summarized away again.

## 0.3.0 — 2026-08-16

- Compressed the Navigator into a denser two-column clinical workstation to reduce scrolling.
- Removed the copy-booking-summary control and its unused browser clipboard logic.
- Simplified the Criteria Matrix heading.
- Recolored and retyped the application using the DSA GI Aligned House brand system: Deep Navy, Pillar Blue, Band Blue, DSA Way Blue, Paper, Gut Pink, and the approved geometric sans stack.

## 0.2.0 — 2026-08-16

- Added a dedicated GitHub Pages build-and-deployment workflow.
- Authorized public website and source-repository access after explicit visibility approval.
- Preserved the no-PHI, no-storage, and clinical-decision-support boundaries.

## 0.1.0 — 2026-08-16

- Added the interactive Sedation Routing Rail.
- Added procedure, location, BMI, cardiopulmonary, medication, dialysis, cognitive, OR, and Pleasanton inputs.
- Added transparent precedence logic and explicit ambiguity flags.
- Added criteria matrix and naltrexone medication guide.
- Added copyable booking summaries, print support, responsive layout, and accessibility treatments.
- Added boundary, precedence, oxygen, dialysis, Pleasanton, and OR/POM tests.

## Backlinks

- [[2026-06-16 DSA GI Sedation Driver Workflow]]
- [[Physician DEX]]
