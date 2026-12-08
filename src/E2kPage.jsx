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
      ["Can I still ask a gastroenterologist a question?", "Yes. Use Consult the Specialist / Advice when offered. GI can respond with advice, request information, or accept the patient for a visit. Watch your Consult/Advice folder."],
      ["Where can I check referral status?", "Type Referral in Chart Search and pause. Spotlight can show the triage decision, referral status and appointment date. You can also open the Referrals tab in Review."],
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
  scheduling: {
    task: "Book a visit or an OpTime procedure.",
    start: "For outreach, open the Appointment Request Workqueue. For a patient who calls in, open Appointment Desk → Active Requests.",
    preview: "new-referrals",
    steps: [
      ["Locate the appointment request", "A referral or an accepted consult creates an appointment request. Review the request and the booking instructions before scheduling.", "new-referrals"],
      ["Clear a booked OpTime request", "Use the usual case creation and booking workflow. After scheduling the procedure in OpTime, select Sched Ext on the appointment request, choose the reason OpTime scheduling and accept.", "optime-reason"],
    ],
    reminder: "Continue working outstanding eConsults until the old queue is clear.",
    resources: [
      ["Practice booking an appointment request", guidedPractice, "Use the scheduling exercise to find a request and follow it into booking."],
      ["Open the scheduling job aids", training, "Find the support staff material in the regional training library."],
    ],
    faq: [
      ["Does a request mean the patient has an appointment?", "A request means booking can begin. Check the appointment date or booking status before telling the patient a visit is scheduled."],
      ["Can every patient self-schedule?", "Booking options depend on the department and order. Follow the options available for that request."],
      legacyFaq,
    ],
  },
};

const screens = {
  "order-search": ["Order and SmartSet Search", "A KPC condition search returns a KP Compass order panel.", "Ordering Clinician Training, slide 10"],
  "choose-pathway": ["Referral or specialist advice", "The panel shows separate referral and specialist advice options.", "Receiving Clinician Training, slide 7"],
  "sender-reply": ["Sender’s response toolbar", "Done and Send to Specialty Pool are the sending clinician’s actions.", "Sending Provider one-pager, page 2"],
  "take-consult": ["Consult/Advice and Take", "Consult/Advice is selected in In Basket and the Take button is highlighted.", "Receiving Clinician Training, slide 9"],
  "triage-actions": ["Receiving clinician’s triage toolbar", "The toolbar highlights Triage Accept, Triage Return, Advice Enc and Send to Ordering Prov.", "Receiving Clinician Training, slide 10"],
  "new-referrals": ["Appointment Request Workqueue", "The new referrals workqueue includes Schedule and Sched Ext on its toolbar.", "Receiving Clinician Training, slide 19"],
  "optime-reason": ["OpTime scheduling reason", "The Reason field in Scheduled Externally shows OpTime scheduling.", "Receiving Clinician Training, slide 34"],
};
const imagePath = key => import.meta.env.BASE_URL + "e2k-screens/" + key + ".png";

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

export function E2kPage({ milestone, role, destinationKey, navigate }) {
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
            const [label, alt, source] = screens[key];
            return <section className="e2k-step" key={key}>
              <h2><span>{i + 1}</span>{title}</h2>
              {text ? <p>{text}</p> : <TriageChoices />}
              <figure>
                <button type="button" aria-label={"Enlarge " + label} aria-haspopup="dialog"
                  onClick={event => setImage({ src: imagePath(key), title: label, alt, trigger: event.currentTarget })}>
                  <img src={imagePath(key)} alt={alt} /><span>Enlarge <b aria-hidden="true">↗</b></span>
                </button>
                <figcaption>{source}. {["order-search", "choose-pathway", "new-referrals"].includes(key) && "Rheumatology training example."}</figcaption>
              </figure>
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
            {guide.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            {role === "sending" && <a href="https://sp-cloud.kp.org/sites/eConsultInfosite/SitePages/E2K-FAQ-Order-Panel.aspx">Regional order panel FAQ</a>}
          </section>
          <Escalations />
        </div>
      </div>
    </> : <>
      <header className="e2k-mast">
        <img src={import.meta.env.BASE_URL + "e2k-wordmark.svg"} width="300" height="124" alt="E2K" />
        <div><h1>From eConsult to KP Compass</h1><p>GI referrals and consults in HealthConnect</p></div>
        <div className="e2k-date"><span>GI go-live</span><time dateTime={milestone.date}>{milestone.displayDate}</time></div>
      </header>
      <section id={selectorId} className="e2k-picker">
        <h2>{index === "training" ? "Training by role" : index === "faq" ? "Frequently asked questions by role" : "Choose your role"}</h2>
        <div className="e2k-choices">{Object.entries(guides).map(([id, item]) => <a key={id} className={"e2k-choice e2k-" + id}
          {...route("e2k-" + id + (index === "workflows" ? "" : "-" + index))}>
          <div><strong>{e2kRoles[id]}</strong><span>{item.task}</span></div><b aria-hidden="true">→</b>
          {id !== "scheduling" && <img src={imagePath(item.preview)} alt="" />}
        </a>)}</div>
      </section>
      <div className="e2k-context"><section><h2>Why the change?</h2><p>KP Compass brings referral decisions into the patient’s chart. A referral starts scheduling when the condition panel’s criteria are met. A consult goes to the specialty team for a decision. This gives us a foundation for simpler handoffs and more booking options over time.</p>
        <p><a href={project}>Regional updates and how-to guides</a> · <a href={video + "108390/preview"}>Self-paced KP Compass course</a></p></section><Escalations /></div>
    </>}
    {image && <WorkflowScreenshotDialog image={image} onClose={() => setImage(null)} />}
  </main>;
}
