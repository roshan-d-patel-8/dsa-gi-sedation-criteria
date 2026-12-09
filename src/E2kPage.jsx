import { useState } from "react";
import { destinationHref, e2kRoles } from "./update-links.js";
import { WorkflowScreenshotDialog } from "./WorkflowScreenshotDialog.jsx";
import "./e2k.css";

const training = "https://sp-cloud.kp.org/sites/eConsultInfosite/SitePages/Training-Material.aspx";
const project = "https://wnht.kp.org/wnht/proj-econsult-KPHC?switcher=overview";
const video = "https://kp-ncal.bravais.com/document/";
const guidedPractice = video + "106722/preview";
const legacyFaq = ["What happens to open eConsults?", "Continue working the existing eConsult queue until those requests are addressed. A new KP Compass order does not clear an older request."];

const guides = {
  sending: {
    task: "Place a referral or ask for specialist advice.",
    start: "In Add Order, search for the condition or specialty. Open the KP Compass panel and read its guidelines before choosing a pathway.",
    preview: "order-search",
    steps: [
      ["Find the condition panel", "Search by condition, specialty, or KPC plus a condition. For example, try “abnormal liver enzymes” for a GI question.", "order-search"],
      ["Choose a referral or consult", "Choose Referral when the panel criteria are met and the patient needs a visit. Choose Consult the Specialist / Advice when you need specialty input. Answer the panel questions, select supporting orders, associate diagnoses and sign.", "choose-pathway"],
      ["Act on the response", "Open Consult/Advice in your In Basket. Use Done after addressing the advice if no further action is needed. If GI asks for details, choose Send to Specialty Pool and reply.", "sender-reply"],
    ],
    reminder: "Leave Triage Accept, Triage Return, Advice Enc and Send to Ordering Prov to the receiving team.",
    resources: [
      ["Watch Specialty Referrals", video + "104885/preview?page=Item1&section=9df21900-e1f5-4fa3-9cf8-a4162c11048c", "See how the signed order reaches the receiving department."],
      ["Dr. Manickam’s ordering walkthrough", video + "116059/preview?page=Item1", "Follow a clinician through the ordering workflow."],
      ["Dr. Wilson-Hannay’s ordering walkthrough", video + "115346/preview?page=Item1", "An alternative recorded sending session."],
    ],
    faq: [
      ["What replaces the PRC search?", "Search in Add Order. The condition panel brings together guidelines, relevant chart information, questions and available order types. ClinConnect carries department information."],
      ["Can I still ask a referring clinician a question?", "Yes. When another clinician sends a consult to GI, open it in Consult/Advice and choose Send to Ordering Prov to ask your question. When you send a consult to another specialty and they ask you for details, reply with Send to Specialty Pool.", "e2k-referring-clinician"],
      ["Where can I check referral status?", "In the patient’s chart, type Referral in Chart Search without pressing Enter. Look in Spotlight for the referral status, triage decision and appointment date when available. You can also open the Referrals tab in Review.", "e2k-referral-status", "referral-status"],
      legacyFaq,
    ],
  },
  receiving: {
    task: "Triage an incoming GI consult.",
    start: "Check into the GI specialty pool. In In Basket, open Consult/Advice, select the message and choose Take.",
    preview: "take-consult",
    steps: [
      ["Take the message", "Select Take before you start reviewing. Colleagues in the pool can see who is handling the consult.", "take-consult"],
      ["Choose the next action", null, "triage-actions"],
    ],
    reminder: "When giving advice, sign the Advice Encounter so the documented response reaches the ordering clinician.",
    resources: [
      ["Rehearse consult triage", guidedPractice, "Use the receiving-clinician exercise to take a practice message and follow its handoff."],
      ["Find the receiving-provider one-pager", training, "Open the regional training library and choose Receiving Physicians and Clinicians."],
    ],
    faq: [
      ["What if I need more information?", "Choose Send to Ordering Prov and state the missing detail. The sender replies with Send to Specialty Pool. Review the response before deciding on advice or a visit."],
      ["What happens after Triage Accept?", "The accepted consult creates an appointment request for scheduling. Include booking instructions when applicable."],
      ["What if there is a questionnaire or order task?", "Complete a required questionnaire before triage. For an associated order task, check into the appropriate pool, open Order Tasks and choose Perform Task."],
      legacyFaq,
    ],
  },

};

const screens = {
  "referral-status": ["Referral status in Spotlight", "The Spotlight result shows the referral status, Triage Decision, and Appointment Dates fields.", "Ordering Clinician Training, slide 15"],
  "order-search": ["Order and SmartSet Search", "A KPC condition search returns a KP Compass order panel.", "Ordering Clinician Training, slide 10"],
  "choose-pathway": ["Referral or specialist advice", "The panel shows separate referral and specialist advice options.", "Receiving Clinician Training, slide 7"],
  "sender-reply": ["Sender’s response toolbar", "Done and Send to Specialty Pool are the sending clinician’s actions.", "Sending Provider one-pager, page 2"],
  "take-consult": ["Consult/Advice and Take", "Consult/Advice is selected in In Basket and the Take button is highlighted.", "Receiving Clinician Training, slide 9"],
  "triage-actions": ["Receiving clinician’s triage toolbar", "The toolbar highlights Triage Accept, Triage Return, Advice Enc and Send to Ordering Prov.", "Receiving Clinician Training, slide 10"],
};
const imagePath = key => import.meta.env.BASE_URL + "e2k-screens/" + key + ".png";

function Screenshot({ screen, onOpen }) {
  const [label, alt, source] = screens[screen];
  return <figure>
    <button type="button" aria-label={"Enlarge " + label} aria-haspopup="dialog"
      onClick={event => onOpen({ src: imagePath(screen), title: label, alt, trigger: event.currentTarget })}>
      <img src={imagePath(screen)} alt={alt} /><span>Enlarge <b aria-hidden="true">↗</b></span>
    </button>
    <figcaption>{source}. {["order-search", "choose-pathway", "referral-status"].includes(screen) && "Rheumatology training example."}</figcaption>
  </figure>;
}

function TriageChoices() {
  return <dl className="e2k-decisions">
    <dt>Patient needs a visit</dt><dd><b>Triage Accept</b> → add booking instructions when applicable → <b>OK</b> → <b>Done</b>. The request goes to scheduling.</dd>
    <dt>Advice resolves the question</dt><dd><b>Triage Return</b> → <b>Advice Given</b> → <b>OK</b>. Open <b>Advice Enc</b>, document the advice and sign the encounter.</dd>
    <dt>You need more information</dt><dd><b>Send to Ordering Prov</b> → enter your question → <b>Send</b>. The reply returns to the specialty pool.</dd>
  </dl>;
}

function Escalations() {
  return <section className="e2k-support" id="e2k-help">
    <h2>Escalations</h2><p>If a workflow is blocked, submit your role, the panel or queue, and what you expected and observed. Share the ticket number with <strong>Ahilan Arulanandan</strong> or <strong>Roshan Patel</strong> through your usual internal channel for follow-up.</p>
    <a href="https://kp.service-now.com/sp">Open ServiceNow@KP ↗</a>
  </section>;
}

export function E2kPage({ milestone, daysToLaunch, role, destinationKey, navigate }) {
  const [image, setImage] = useState(null);
  const guide = guides[role];
  const index = destinationKey === "e2k-training" ? "training" : destinationKey === "e2k-faq" ? "faq" : "workflows";
  const route = key => ({ href: destinationHref(key), onClick: event => navigate(key, event) });
  const selectorId = { workflows: "e2k-work", training: "e2k-learn", faq: "e2k-faq" }[index];
  return <main id="e2k-panel" className="e2k-page" role="tabpanel" aria-labelledby="e2k-tab">
    {guide ? <>
      <header className="e2k-role-header" id="e2k-role-start">
        <nav aria-label="E2K guide navigation"><a {...route("e2k-workflows")}>← All E2K roles</a><a href="#e2k-help">Escalations</a></nav>
        <h1>{e2kRoles[role]}</h1><p>{guide.start}</p>
      </header>
      <nav className="e2k-links" aria-label="On this page"><a href="#e2k-steps">Workflow</a><a href="#e2k-learn">Training</a><a href="#e2k-faq">FAQ</a></nav>
      <div className="e2k-layout">
        <section id="e2k-steps" className="e2k-procedure" aria-label={e2kRoles[role] + " workflow"}>
          {guide.steps.map(([title, text, key], i) => {
            return <section className="e2k-step" key={key}>
              <h2><span>{i + 1}</span>{title}</h2>
              {text ? <p>{text}</p> : <TriageChoices />}
              <Screenshot screen={key} onOpen={setImage} />
            </section>;
          })}
          <p className="e2k-reminder"><b>Remember</b> {guide.reminder}</p>
        </section>
        <div className="e2k-reference">
          <section id="e2k-learn"><h2>{e2kRoles[role]} training</h2>
            <p>Use your KP sign-in for these resources.</p>
            <ul>{guide.resources.map(([label, href, description]) => <li key={href}><a href={href}>{label}</a><small>{description}</small></li>)}</ul>
            {role === "sending" && <a href={guidedPractice}>Practice an order in the sandbox</a>}
          </section>
          <section id="e2k-faq"><h2>{e2kRoles[role]} FAQ</h2>
            {guide.faq.map(([q, a, id, screen]) => <details key={q} id={id}>
              <summary>{q}</summary><p>{a}</p>
              {screen && <Screenshot screen={screen} onOpen={setImage} />}
            </details>)}
            {role === "sending" && <a href="https://sp-cloud.kp.org/sites/eConsultInfosite/SitePages/E2K-FAQ-Order-Panel.aspx">Regional order panel FAQ</a>}
          </section>
          <Escalations />
        </div>
      </div>
    </> : <>
      <header className="e2k-mast">
        <img src={import.meta.env.BASE_URL + "e2k-wordmark.svg"} width="300" height="124" alt="E2K" />
        <div><h1>From eConsult to KP Compass</h1><p>GI referrals and consults in HealthConnect</p></div>
        <div className="e2k-date" id="e2k-launch-countdown">
          <span>GI go-live</span>
          <time dateTime={milestone.date}>{milestone.displayDate}</time>
          {daysToLaunch >= 0 && (
            <strong className="e2k-days">{daysToLaunch === 0 ? "Launch day" : `${daysToLaunch} ${daysToLaunch === 1 ? "day" : "days"} to go`}</strong>
          )}
        </div>
      </header>
      <section id={selectorId} className="e2k-picker">
        <h2>{index === "training" ? "Training by role" : index === "faq" ? "Frequently asked questions by role" : "Choose your role"}</h2>
        <div className="e2k-choices">{Object.entries(guides).map(([id, item]) => <a key={id} className={"e2k-choice e2k-" + id}
          {...route("e2k-" + id + (index === "workflows" ? "" : "-" + index))}>
          <div><strong>{e2kRoles[id]}</strong><span>{item.task}</span></div><b aria-hidden="true">→</b>
          <img src={imagePath(item.preview)} alt="" />
        </a>)}</div>
      </section>
      <div className="e2k-context"><section><h2>Why the change?</h2><p>KP Compass brings referral decisions into the patient’s chart. A referral starts scheduling when the condition panel’s criteria are met. A consult goes to the specialty team for a decision. This gives us a foundation for simpler handoffs and more booking options over time.</p>
        <p><a href={project}>Regional updates and how-to guides</a> · <a href={video + "108390/preview"}>Self-paced KP Compass course</a></p></section><Escalations /></div>
    </>}
    {image && <WorkflowScreenshotDialog image={image} onClose={() => setImage(null)} />}
  </main>;
}
