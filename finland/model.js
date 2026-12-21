import { key, issue, verify, identity } from "../core/wallet.ts";
const day = (d) =>
  Math.round((Date.parse(d) - Date.UTC(2026, 0, 1)) / 86400000);
const issuers = new Map();
function sign(from, type, data, date) {
  const issuer = "fi-" + from;
  if (!issuers.has(from)) issuers.set(from, { secret: key() });
  const record = issuers.get(from);
  const entry = issue(
    record.secret,
    issuer,
    identity("Aino Demo"),
    type,
    data,
    day(date),
  );
  record.publicKey ??= entry.publicKey;
  return entry;
}
export function authentic(entry, from, date) {
  return (
    !!entry &&
    verify(entry, day(date), "fi-" + from, issuers.get(from)?.publicKey)
  );
}
// Synthetic case. Strings separated by | are English and Finnish.
export const profiles = [
  "Fixed term|Määräaikaisuus",
  "Dismissal|Irtisanominen",
  "Resignation|Irtisanoutuminen",
  "Mutual agreement|Yhteinen sopimus",
  "Entrepreneur|Yrittäjä",
  "Student|Opiskelija",
  "Occasional work|Keikkatyö",
  "Assisted service|Tuettu asiointi",
  "Returning applicant|Palaava asiakas",
];
export const names = [
  "Citizen|Kansalainen",
  "Former employer|Entinen työnantaja",
  "Employment services|Työllisyyspalvelut",
  "Kela",
  "Education services|Koulutuspalvelut",
  "Incomes Register|Tulorekisteri",
  "Specialist|Asiantuntija",
  "New employer|Uusi työnantaja",
  "Unemployment fund|Työttömyyskassa",
  "YTJ",
  "KEHA Centre|KEHA-keskus",
  "Pension record|Työeläketiedot",
  "UMA",
  "Training provider|Kouluttaja",
  "Wellbeing services|Hyvinvointipalvelut",
];
export const stages = [
  "Anticipation|Ennakointi",
  "Registration|Ilmoittautuminen",
  "Statement|Lausunto",
  "Benefit|Etuus",
  "Changes|Muutokset",
  "New path|Uusi polku",
];
export const events = [
  "EmploymentTerminationRecorded",
  "EmploymentEnded",
  "JobseekerRegistered",
  "ClarificationRequested",
  "ClarificationProvided",
  "LabourPolicyStatementIssued",
  "BenefitApplicationSubmitted",
  "BenefitDecisionIssued",
  "IncomeReported",
  "IncomeReportCorrected",
  "StudyPlaceAccepted",
  "StudiesStarted",
  "StudiesInterrupted",
  "EntrepreneurshipStarted",
  "PartTimeEmploymentStarted",
  "TemporaryWorkStarted",
  "EmploymentEstablished",
  "UnemploymentEnded",
  "BenefitStatusChanged",
  "ServicePlanUpdated",
  "MandateRevoked",
  "LabourPolicyStatementUpdated",
];
export const changes = [
  "Two weeks of work|Kahden viikon työ",
  "Part-time job|Osa-aikatyö",
  "Start studies|Opintojen aloitus",
  "Accept a study place|Opiskelupaikan vastaanotto",
  "Start a business|Yrityksen perustaminen",
  "Volunteer|Vapaaehtoistyö",
  "Full-time work|Kokoaikatyö",
  "Interrupt studies|Opintojen keskeytys",
  "Other support|Muu tuki",
];
export const impacts = [
  "Check dates and income with payer|Tarkista työaika ja tulot maksajan kanssa",
  "Review hours and income|Tarkista työtunnit ja tulot",
  "Ask specialist about study extent|Selvitä opintojen laajuus asiantuntijan kanssa",
  "Confirm actual study start|Vahvista opintojen alkaminen",
  "Clarify business activity|Selvitä yritystoiminta",
  "Ask about tasks and hours|Selvitä tehtävät ja tunnit",
  "Review end date with payer|Tarkista päättymispäivä maksajan kanssa",
  "Confirm interruption date|Vahvista keskeytyspäivä",
  "Review support needs personally|Selvitä tuen tarve tapaamisessa",
];
export const income = [
  "Final pay for January|Tammikuun loppupalkka",
  "New February earnings|Uusi helmikuun palkka",
  "Incorrect report|Virheellinen ilmoitus",
  "Earning period missing|Ansaintakausi puuttuu",
];
export function fresh(p = 0, payer = 3) {
  return {
    p,
    payer,
    id: crypto.randomUUID(),
    date: "2027-01-15",
    state: "start",
    active: true,
    log: [],
    wallet: [],
    entries: {},
    issue: "",
    stage: 0,
  };
}
export const latest = (s, type) => s.wallet.findLast((c) => c.type[1] === type);
export const options = {
  start: "Record termination|Kirjaa työsuhteen päättyminen",
  future: "Advance to 1 February|Siirry helmikuun alkuun",
  confirm:
    "Confirm registration & application|Vahvista ilmoittautuminen ja hakemus",
  submit: "Send application|Lähetä hakemus",
  assess: "Check evidence|Tarkista tiedot",
  reply: "Provide clarification|Anna selvitys",
  review: "Specialist confirms facts|Asiantuntija vahvistaa tiedot",
  statement: "Issue statement|Anna lausunto",
  decision: "Record payer decision|Kirjaa maksajan päätös",
  correct: "Correct report|Korjaa ilmoitus",
  finish: "Confirm transition|Vahvista siirtyminen",
  assist: "Complete assisted intake|Täytä tiedot yhdessä",
  map: "Restore field mapping|Palauta kenttävastaavuus",
};
export function act(old, cmd, v = 0) {
  const s = structuredClone(old),
    C = 0,
    E = 2,
    P = s.payer;
  if (!s.active) return old;
  const add = (
    stage,
    from,
    to,
    event,
    why,
    type = "",
    data = {},
    refs = [],
    human = false,
  ) => {
    const n = s.log.length + 1,
      id = s.id + "-" + n,
      prior = latest(s, type);
    for (const id of refs) {
      const x = s.entries[id];
      if (!x || !authentic(x.entry, x.from, s.date))
        throw Error("Evidence verification failed");
    }
    const entry = type ? sign(from, type, data, s.date) : null;
    const vc = entry?.vc;
    if (vc) {
      s.wallet.push(vc);
      s.entries[vc.id] = { entry, from, supersedes: prior?.id };
    }
    s.stage = stage;
    s.log.push({
      n,
      stage,
      from,
      to,
      event,
      why,
      data,
      refs,
      human,
      vc: vc?.id,
      at: s.date,
      available: s.wallet.length - Number(!!vc),
      envelope: {
        specversion: "1.0",
        source: "urn:demo:fi:" + from,
        type: "fi.demo." + event,
        id,
        time: s.date + "T10:00:00Z",
        subject: "subscription-01",
        data: {
          version: n,
          correlation: s.id,
          cause: s.log.at(-1)?.envelope.id,
          effective: data.end || s.date,
        },
      },
    });
  };
  const ids = (...types) => types.map((t) => latest(s, t)?.id).filter(Boolean);
  if (cmd === "revoke") {
    add(
      s.stage,
      C,
      C,
      "MandateRevoked",
      "All delegated work paused|Valtuutettu asiointi keskeytetty",
    );
    s.active = false;
    return s;
  }
  if (cmd === "help") {
    if (s.help) return old;
    s.help = true;
    add(
      s.stage,
      C,
      6,
      "AppointmentRequested",
      "Assisted channel · phone or desk|Tuettu asiointi · puhelin tai toimipiste",
      "",
      { appointment: s.date + " 14:00" },
      [],
      true,
    );
    return s;
  }
  if (cmd === "change" && s.state === "monitor" && changes[v]) {
    const src = [7, 7, 4, 4, 9, C, 7, 4, C][v],
      type = [
        "TemporaryWorkStarted",
        "PartTimeEmploymentStarted",
        "StudiesStarted",
        "StudyPlaceAccepted",
        "EntrepreneurshipStarted",
        "VolunteerDeclared",
        "EmploymentEstablished",
        "StudiesInterrupted",
        "SupportRequested",
      ][v];
    s.date = "2027-03-01";
    s.transition = v;
    s.issue = impacts[v];
    add(
      4,
      src,
      C,
      type,
      s.issue,
      [
        "NewEmploymentCredential",
        "NewEmploymentCredential",
        "StudyRightAttestation",
        "StudyAdmissionAttestation",
        "BusinessRegistrationAttestation",
        "",
        "NewEmploymentCredential",
        "StudyRightAttestation",
        "",
      ][v],
      { change: changes[v] },
    );
    add(
      4,
      C,
      E,
      "ReviewRequested",
      s.issue,
      "",
      { change: changes[v] },
      ids(s.wallet.at(-1).type[1]).filter(() => ![5, 8].includes(v)),
    );
    s.state = [6, 8].includes(v) ? "finish" : "reply";
    return s;
  }
  if (cmd === "income" && s.state === "monitor" && income[v]) {
    if (s.date < "2027-02-20") s.date = "2027-02-20";
    s.report = v;
    const data = {
      earned: [
        "2027-01-01 / 2027-01-31",
        "2027-02-03 / 2027-02-08",
        "2027-02-04",
        "?",
      ][v],
      occurred: "2027-02-10",
      paid: "2027-02-10",
      recorded: "2027-02-12",
      reported: "2027-02-18",
      published: "2027-02-19",
      received: s.date,
      processed: s.date,
    };
    add(4, 5, C, "IncomeReported", income[v], "IncomeAttestation", data);
    s.issue = [
      "Prior period · retain statement|Aiempi kausi · säilytä lausunto",
      "Review new earnings|Selvitä uudet ansiot",
      "Ask source to correct|Pyydä lähteen korjausta",
      "Ask for earning period|Pyydä ansaintakausi",
    ][v];
    add(
      4,
      C,
      P,
      "IncomeReview",
      s.issue,
      "",
      { earned: data.earned, paid: data.paid },
      ids("IncomeAttestation", "LabourPolicyStatement"),
    );
    s.state = ["monitor", "reply", "correct", "reply"][v];
    return s;
  }
  if (cmd === "mismatch" && s.state === "assess") {
    s.state = "map";
    add(
      2,
      E,
      C,
      "MappingMissing",
      "Cannot match end date|Päättymispäivän vastaavuus puuttuu",
    );
    return s;
  }
  if (cmd !== s.state || !options[cmd]) return old;
  switch (cmd) {
    case "start":
      add(
        0,
        1,
        C,
        events[0],
        "Prepare only · employment continues|Vain valmistelu · työ jatkuu",
        "EmploymentTerminationCredential",
        {
          end: "2027-01-31",
          reason: profiles[s.p >= 4 ? 0 : s.p],
          employer: "Demo Oy",
        },
      );
      add(
        0,
        1,
        C,
        "EmploymentEvidence",
        "Verify current relationship|Tarkista nykyinen työsuhde",
        "EmploymentRelationshipCredential",
        { start: "2025-01-01", employer: "Demo Oy" },
      );
      if (s.p === 4)
        add(
          0,
          9,
          C,
          "RegistryCheck",
          "Review enterprise|Selvitä yritys",
          "BusinessRegistrationAttestation",
          { business: "Demo Tmi" },
        );
      if (s.p === 5)
        add(0, 4, C, "StudyCheck", "KOSKI / VIRTA", "StudyRightAttestation", {
          study: "Active|Voimassa",
        });
      if (s.p === 8)
        add(
          0,
          11,
          C,
          "ReuseHistory",
          "Reuse prior record|Hyödynnä aiempi tieto",
          "EmploymentHistoryAttestation",
          { previous: "2025" },
        );
      s.state = "future";
      break;
    case "future":
      s.date = "2027-02-01";
      add(
        1,
        1,
        C,
        events[1],
        "Confirm facts before filing|Vahvista tiedot ennen lähetystä",
        "",
        { end: "2027-01-31" },
      );
      s.state = s.p === 7 ? "assist" : "confirm";
      break;
    case "assist":
      add(
        1,
        6,
        C,
        "Assisted",
        "Review together at the desk|Tarkistetaan yhdessä toimipisteessä",
        "",
        {},
        [],
        true,
      );
      s.state = "confirm";
      break;
    case "confirm":
      add(
        1,
        C,
        E,
        "RegistrationRequest",
        "Customer confirmed both requests|Asiakas vahvisti molemmat pyynnöt",
        "",
        { end: "2027-01-31" },
        ids("EmploymentTerminationCredential", "EmploymentHistoryAttestation"),
        true,
      );
      add(
        1,
        E,
        C,
        events[2],
        "Registration confirmed|Ilmoittautuminen vahvistettu",
        "JobseekerRegistrationAttestation",
        { registered: s.date },
      );
      s.state = "submit";
      break;
    case "submit":
      add(
        3,
        C,
        P,
        events[6],
        "Apply while assessment proceeds|Hae etuutta arvioinnin aikana",
        "",
        { registered: s.date },
        ids("JobseekerRegistrationAttestation"),
      );
      add(
        3,
        P,
        C,
        "ReceiptIssued",
        "Waiting for statement|Odottaa lausuntoa",
        "BenefitApplicationReceipt",
        { received: s.date },
      );
      s.state = "assess";
      break;
    case "map":
      add(
        2,
        E,
        C,
        "MappingRestored",
        "Validated mapping restored|Vastaavuus palautettu",
      );
      s.state = "assess";
      break;
    case "assess": {
      const extra =
        s.p === 4
          ? { business: "Demo Tmi" }
          : s.p === 5
            ? { study: "Active|Voimassa" }
            : {};
      add(
        2,
        C,
        E,
        "EvidencePresented",
        "Check termination and relevant circumstances|Tarkista päättyminen ja olosuhteet",
        "",
        { end: "2027-01-31", reason: profiles[s.p >= 4 ? 0 : s.p], ...extra },
        ids(
          "EmploymentTerminationCredential",
          "BusinessRegistrationAttestation",
          "StudyRightAttestation",
        ),
      );
      s.state = [2, 3, 4, 5, 6].includes(s.p) ? "reply" : "statement";
      if (s.state === "reply") {
        s.issue = profiles[s.p];
        add(
          2,
          E,
          C,
          events[3],
          "Specialist needs details|Asiantuntija tarvitsee lisätietoja",
          "",
          { reason: s.issue, due: "2027-02-08" },
        );
      }
      break;
    }
    case "reply":
      add(
        2,
        C,
        6,
        events[4],
        "Same case · clarification attached|Sama asia · selvitys liitetty",
        "",
        {
          topic: s.issue,
          answer: "Demo evidence supplied|Esimerkkiselvitys annettu",
        },
        [],
        true,
      );
      s.state = "review";
      break;
    case "review":
      add(
        2,
        6,
        E,
        "Reviewed",
        "Human review completed|Asiantuntijan arvio valmis",
        "",
        { topic: s.issue },
        [],
        true,
      );
      s.state = "statement";
      break;
    case "statement": {
      const update = !!latest(s, "LabourPolicyStatement");
      add(
        2,
        E,
        C,
        update ? events[21] : events[5],
        "Illustrative assessment complete|Esimerkkiarvio valmis",
        "LabourPolicyStatement",
        { assessment: "Reviewed|Arvioitu", effective: s.date },
      );
      add(
        3,
        C,
        P,
        "StatementPresented",
        "Payer can now assess|Maksaja voi nyt arvioida",
        "",
        { assessment: "Reviewed|Arvioitu", effective: s.date },
        ids("LabourPolicyStatement"),
      );
      s.state = "decision";
      break;
    }
    case "decision":
      add(
        3,
        P,
        C,
        events[7],
        "Separate simulated payer decision|Maksajan erillinen esimerkkipäätös",
        "UnemploymentBenefitDecision",
        {
          result: v
            ? "Further assessment|Lisäarvio"
            : "Approved in demo|Hyväksytty demossa",
        },
        ids("BenefitApplicationReceipt", "LabourPolicyStatement"),
        true,
      );
      if (!latest(s, "EmploymentServicePlan"))
        add(
          4,
          E,
          C,
          events[19],
          "Monitor changes|Seurataan muutoksia",
          "EmploymentServicePlan",
          { next: "Job search|Työnhaku" },
        );
      s.issue = "";
      s.state = "monitor";
      break;
    case "correct":
      add(
        4,
        5,
        C,
        events[9],
        "Replaces incorrect period|Korvaa virheellisen kauden",
        "IncomeAttestation",
        { earned: "2027-01-01 / 2027-01-31" },
      );
      add(
        4,
        C,
        P,
        "CorrectionPresented",
        "Previous period|Aiempi kausi",
        "",
        { earned: "2027-01-01 / 2027-01-31" },
        ids("IncomeAttestation"),
      );
      s.issue = "";
      s.state = "monitor";
      break;
    case "finish":
      add(
        5,
        E,
        P,
        s.transition === 6 ? events[17] : events[18],
        "Reassess with customer|Arvioi asiakkaan kanssa",
        "",
        { change: changes[s.transition] },
        [],
        true,
      );
      s.state = "closed";
      s.issue = "";
      break;
  }
  return s;
}
