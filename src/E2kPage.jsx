import "./e2k.css";

const training = "https://sp-cloud.kp.org/sites/eConsultInfosite/SitePages/Training-Material.aspx";
const project = "https://wnht.kp.org/wnht/proj-econsult-KPHC?switcher=overview";
const video = "https://kp-ncal.bravais.com/document/";

const faq = [
  ["What replaces the eConsult PRC search?", "In Add Order, search for the condition, the specialty, or “KPC” plus the condition. The panel brings the guidelines, relevant chart details, questions and available pathways together. Look in ClinConnect for department information."],
  ["Can I still ask a gastroenterologist a question?", "Yes. Choose Consult the Specialist / Advice when the panel offers it. The GI team can answer, ask for more information, or accept the patient for a visit. Watch your Consult/Advice In Basket for the response."],
  ["What happens to open eConsults?", "Continue working the existing eConsult queue until those requests are addressed. A new KP Compass order does not clear an older request."],
  ["Where can I check referral status?", "In the patient chart, type Referral in Chart Search and pause. The Spotlight result can show the referral status, triage decision and appointment date. You can also use the Referrals tab in Review."],
  ["Can every patient book directly?", "Booking options depend on the department and order. Follow the options offered for that request. An appointment request means scheduling can begin. It does not confirm that an appointment has been booked."],
  ["What if the consult has a questionnaire or task?", "Complete a required questionnaire before triage. For an associated order task, check into the appropriate pool, open Order Tasks in In Basket and choose Perform Task."],
];

function Workflow({ title, summary, children }) {
  return <details className="e2k-workflow">
    <summary><span><strong>{title}</strong><small>{summary}</small></span></summary>
    <div className="e2k-steps">{children}</div>
  </details>;
}

export function E2kPage({ milestone }) {
  return <main id="e2k-panel" className="e2k-page" role="tabpanel" aria-labelledby="e2k-tab">
    <header className="e2k-hero">
      <div><img src={import.meta.env.BASE_URL + "e2k-wordmark.svg"} alt="E2K" width="300" height="124" />
        <h1>From eConsult to KP Compass</h1>
        <p>GI referrals move into HealthConnect. Start with the patient’s condition to find the referral criteria, request specialty advice, or send a patient for scheduling.</p>
      </div>
      <div className="e2k-date"><span>DSA GI go-live</span><time dateTime={milestone.date}>{milestone.displayDate}</time></div>
    </header>
    <nav className="e2k-jumps" aria-label="On this page">
      <a href="#e2k-work">Workflows</a><a href="#e2k-learn">Training</a><a href="#e2k-help">Escalations</a><a href="#e2k-faq">FAQ</a>
    </nav>
    <div className="e2k-columns">
      <div>
        <section id="e2k-work" aria-labelledby="e2k-work-title" className="e2k-card">
          <h2 id="e2k-work-title">What are you doing?</h2>
          <p className="e2k-tldr"><strong>TL;DR</strong> A referral starts scheduling when the panel criteria are met. A consult goes to the specialty team for a decision.</p>
          <Workflow title="Send a referral or ask for advice" summary="Start in Add Order. Choose the pathway in the condition panel.">
            <ol><li>Search by condition or specialty. For example, try “abnormal liver enzymes” for a GI question. Read <b>Important Information</b> and <b>Guidelines</b> before selecting a pathway.</li><li>Choose <b>Referral</b> when the panel criteria are met and the patient needs specialty care. Choose <b>Consult the Specialist / Advice</b> for specialist input. Complete the questions and supporting orders, associate the diagnoses and sign.</li><li>Read the reply in <b>Consult/Advice</b>. Use <b>Done</b> once the advice is addressed, or <b>Send to Specialty Pool</b> to answer a request for information.</li></ol>
            <p className="e2k-caution"><b>Don’t use receiving-team buttons as the sender.</b> Triage Accept, Triage Return, Advice Enc and Send to Ordering Prov belong to the specialty team.</p>
          </Workflow>
          <Workflow title="Triage an incoming consult" summary="Check into the specialty pool, open Consult/Advice and take the message.">
            <ul><li><b>Patient needs a visit:</b> choose <b>Triage Accept</b>. Add booking instructions when applicable, confirm with <b>OK</b> and select <b>Done</b>. The appointment request goes to scheduling.</li><li><b>Advice resolves the question:</b> choose <b>Triage Return → Advice Given</b>, open <b>Advice Enc</b>, document the advice and sign the encounter. The response routes to the ordering clinician.</li><li><b>You need more information:</b> choose <b>Send to Ordering Prov</b>. State the specific question so the clinician can reply to the pool.</li></ul>
            <p className="e2k-tip"><b>Do take the message first.</b> Others in the pool can see who is working on it.</p>
          </Workflow>
          <Workflow title="Schedule a visit or procedure" summary="Find referrals and accepted consults in the Appointment Request Workqueue.">
            <ol><li>Use the workqueue for outreach, or <b>Appointment Desk → Active Requests</b> when the patient calls. Check the request and the available scheduling options.</li><li>For an OpTime procedure, follow the usual case creation and booking steps. To clear its appointment request, choose <b>Sched Ext</b> and the reason <b>OpTime scheduling</b>.</li></ol>
            <p className="e2k-caution"><b>Don’t overlook existing eConsults.</b> Continue to work the old queue until it is clear.</p>
          </Workflow>
        </section>
        <section id="e2k-learn" className="e2k-card" aria-labelledby="e2k-learn-title">
          <h2 id="e2k-learn-title">Learn the workflow</h2>
          <p>Choose one resource for the task ahead. These links open KP training and may require sign-in.</p>
          <dl className="e2k-resources">
            <dt>See the referral handoff</dt><dd>Follow an order into the receiving department. <a href={video + "104885/preview?page=Item1&section=9df21900-e1f5-4fa3-9cf8-a4162c11048c"}>Watch Specialty Referrals</a></dd>
            <dt>Practice at your own pace</dt><dd>Work through <a href={video + "108390/preview"}>Mastering KP Compass</a>. In the training sandbox, try one sample case and check where the next person receives it. Use <a href={video + "106722/preview"}>Guided Practice for E2K</a> for the sandbox steps.</dd>
            <dt>Follow a sending clinician</dt><dd>Choose either recorded ordering session. <a href={video + "116059/preview?page=Item1"}>Dr. Manickam’s walkthrough</a> · <a href={video + "115346/preview?page=Item1"}>Dr. Wilson-Hannay’s walkthrough</a></dd>
          </dl>
          <a href={training}>Browse role-specific KP job aids</a>
        </section>
      </div>
      <div>
        <aside className="e2k-why"><h2>Why the change?</h2><p>eConsult used a separate referral tool. KP Compass puts the decision and the handoff in the patient’s chart. That gives us a foundation for simpler referrals and more booking options over time.</p><a href={project}>Regional updates and how-to guides</a></aside>
        <section id="e2k-help" className="e2k-card e2k-help" aria-labelledby="e2k-help-title">
          <h2 id="e2k-help-title">Escalations</h2>
          <p>If an order lands in the wrong place or a step blocks your work, submit a support ticket. Include your role, the panel or queue, what you expected and what happened.</p>
          <a className="e2k-button" href="https://kp.service-now.com/sp">Open ServiceNow@KP <span aria-hidden="true">↗</span></a>
          <p>Share the ticket number with <b>Ahilan Arulanandan</b> or <b>Roshan Patel</b> through your usual internal channel. Use the ticket to track the response and flag a recurring issue.</p>
        </section>
      </div>
    </div>
    <section id="e2k-faq" className="e2k-card" aria-labelledby="e2k-faq-title">
      <h2 id="e2k-faq-title">Frequently asked questions</h2>
      {faq.map(([question, answer]) => <details className="e2k-question" key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      <p>For additional panel-specific questions, see the <a href="https://sp-cloud.kp.org/sites/eConsultInfosite/SitePages/E2K-FAQ-Order-Panel.aspx">regional order panel FAQ</a>.</p>
    </section>
  </main>;
}
