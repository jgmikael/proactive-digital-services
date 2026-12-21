import {
  authentic,
  fresh,
  act,
  options,
  profiles,
  names,
  stages,
  changes,
  impacts,
  income,
} from "./model.js";
const app = document.querySelector("#app");
let fi = (
    new URLSearchParams(location.search).get("lang") || navigator.language
  ).startsWith("fi"),
  s = fresh(),
  role = 0,
  tab = 0,
  pos = 0,
  choice = 0,
  clock,
  delay = 1600,
  playing = false;
const t = (x) =>
  String(x ?? "").split("|")[+fi] ?? String(x ?? "").split("|")[0];
const btn = (a, l, on = false) =>
  '<button data-a="' +
  a +
  '" class="' +
  (on ? "on" : "") +
  '">' +
  t(l) +
  "</button>";
const select = (key, list, i, l) =>
  "<label>" +
  t(l) +
  '<select id="' +
  key +
  '">' +
  list
    .map(
      (x, j) =>
        '<option value="' +
        j +
        '" ' +
        (i === j ? "selected" : "") +
        ">" +
        t(x) +
        "</option>",
    )
    .join("") +
  "</select></label>";
const actor = (i) => t(names[i]);
const fields = {
  end: "Employment ends|Työ päättyy",
  start: "Start|Alku",
  employer: "Employer|Työnantaja",
  reason: "Reason|Syy",
  earned: "Earning period|Ansaintakausi",
  paid: "Payment|Maksupäivä",
  registered: "Registered|Rekisteröity",
  assessment: "Assessment|Arvio",
  result: "Result|Tulos",
  due: "Due|Määräaika",
  effective: "Effective|Voimassa",
  received: "Received|Vastaanotettu",
  reported: "Reported|Ilmoitettu",
  recorded: "Recorded|Kirjattu",
  published: "Published|Julkaistu",
  processed: "Processed|Käsitelty",
  occurred: "Occurred|Tapahtuma",
  change: "Change|Muutos",
  next: "Next|Seuraavaksi",
  topic: "Topic|Aihe",
  answer: "Response|Vastaus",
  appointment: "Appointment|Tapaaminen",
  study: "Studies|Opinnot",
  business: "Enterprise|Yritys",
};
const data = (d) =>
  Object.entries(d)
    .filter(([k]) => k !== "id")
    .map(
      ([k, v]) =>
        '<div class="line"><small>' +
        t(fields[k] || k) +
        "</small>" +
        t(v) +
        "</div>",
    )
    .join("");
const modes = [
  "Situation|Tilanne",
  "Journey|Polku",
  "Service step|Asiointivaihe",
  "Agents|Agentit",
  "Wallet|Lompakko",
  "What if…|Entä jos…",
  "Impact|Vaikutus",
  "Ecosystem|Ekosysteemi",
];
const phases = {
  start: "Working|Työssä",
  future: "Employment ends on 31 Jan|Työ päättyy 31.1.",
  monitor: "Monitoring changes|Muutosten seuranta",
  closed: "Transition recorded|Siirtymä kirjattu",
  confirm: "Your confirmation is needed|Vahvistuksesi tarvitaan",
  reply: "Clarification needed|Selvitys tarvitaan",
  decision: "Awaiting payer decision|Odottaa maksajan päätöstä",
  review: "Specialist review|Asiantuntijan arvio",
  statement: "Assessment ready|Arvio valmis",
};
const visible = () =>
  s.log.filter((e) => !role || [e.to, e.from].includes(role));
const vc = (id) => s.wallet.find((c) => c.id === id);
const translated = {
  EmploymentTerminationRecorded: "Päättyminen kirjattu",
  EmploymentEvidence: "Työsuhdetiedot",
  StudyCheck: "Opintotiedot",
  RegistryCheck: "Rekisteritarkistus",
  ReuseHistory: "Aiemmat tiedot",
  EmploymentEnded: "Työsuhde päättynyt",
  RegistrationRequest: "Ilmoittautuminen",
  JobseekerRegistered: "Työnhaku voimassa",
  BenefitApplicationSubmitted: "Hakemus lähetetty",
  ReceiptIssued: "Kuittaus",
  EvidencePresented: "Tiedot esitetty",
  ClarificationRequested: "Selvityspyyntö",
  ClarificationProvided: "Selvitys annettu",
  Reviewed: "Asiantuntija-arvio",
  LabourPolicyStatementIssued: "Työvoimapoliittinen lausunto",
  StatementPresented: "Lausunto maksajalle",
  BenefitDecisionIssued: "Etuuspäätös",
  ServicePlanUpdated: "Palvelusuunnitelma",
  IncomeReported: "Tuloilmoitus",
  IncomeReview: "Tulojen tarkistus",
  IncomeReportCorrected: "Tulokorjaus",
  CorrectionPresented: "Korjaus välitetty",
  ReviewRequested: "Tarkistuspyyntö",
  LabourPolicyStatementUpdated: "Päivitetty lausunto",
  MandateRevoked: "Valtuus peruttu",
  UnemploymentEnded: "Työttömyys päättynyt",
};
const title = (e) =>
  fi
    ? translated[e.event] || t(e.why)
    : e.event.replace(/([a-z])([A-Z])/g, "$1 $2");
const json = (o) =>
  "<details><summary>JSON</summary><pre>" +
  JSON.stringify(o, null, 2) +
  "</pre></details>";
const status = (e) =>
  Object.values(s.entries).some((c) => c.supersedes === e.vc)
    ? "Superseded|Korvattu"
    : "Recorded|Kirjattu";
const edge = (e) => actor(e.from) + " → " + actor(e.to);
function transaction(e) {
  const input = e.refs.map(vc).filter(Boolean);
  const fieldsOut = Object.keys(e.data);
  const available = role
    ? []
    : input.flatMap((c) =>
        Object.keys(c.credentialSubject)
          .filter((k) => k !== "id")
          .map((k) => [k, c]),
      );
  return (
    "<small>" +
    t(
      "Origin · Employment termination recorded|Alkutapahtuma · Työsuhteen päättyminen kirjattu",
    ) +
    "</small><h2>" +
    title(e) +
    "</h2><p>" +
    t(e.why) +
    '</p><div class="grid"><article><small>01 · ' +
    t("Sender|Lähettäjä") +
    "</small><h3>" +
    actor(e.from) +
    "</h3>" +
    t(
      e.human
        ? "Human confirmation|Henkilön vahvistus"
        : e.from === 0
          ? "Citizen mandate|Asiointivaltuus"
          : "Service policy|Palvelun säännöt",
    ) +
    input
      .map(
        (c) =>
          '<div class="line">' +
          c.type[1] +
          "<small>" +
          actor(s.entries[c.id].from) +
          "</small></div>",
      )
      .join("") +
    '</article><article class="flow"><small>02 · ' +
    t("Shared data|Välitetyt tiedot") +
    "</small>" +
    data(e.data) +
    (available.length
      ? "<p>" +
        available.filter(([k]) => fieldsOut.includes(k)).length +
        " / " +
        available.length +
        " " +
        t("source fields shared|lähdekenttää jaettu") +
        "</p>"
      : "") +
    "</article><article><small>03 · " +
    t("Recipient|Vastaanottaja") +
    "</small><h3>" +
    actor(e.to) +
    "</h3>" +
    t(e.why) +
    (!role && e.vc
      ? "<p>↓ " +
        t("Personal wallet|Oma lompakko") +
        "</p>" +
        btn("tab4", vc(e.vc).type[1])
      : "") +
    "</article></div>" +
    (available.length
      ? "<details><summary>" +
        t("Source → requirement → match|Lähde → vaatimus → vastaavuus") +
        "</summary>" +
        available
          .map(
            ([k, c]) =>
              "<p>" +
              c.type[1] +
              " → fi:" +
              k +
              " · " +
              t(fields[k] || k) +
              " · " +
              t(
                !fieldsOut.includes(k)
                  ? "Withheld|Ei jaettu"
                  : e.data[k] === c.credentialSubject[k]
                    ? "✓ Match|✓ Vastaa"
                    : "Check|Tarkista",
              ) +
              "</p>",
          )
          .join("") +
        "</details>"
      : "") +
    json({ notification: e.envelope, exchange: e.data, evidence: e.refs })
  );
}
function render() {
  document.documentElement.lang = fi ? "fi" : "en";
  const list = visible(),
    e = list[pos] || list.at(-1),
    next = options[s.state];
  const roleList = [0, 1, 2, s.payer, 4, 6, 5, 7, 9],
    pending = !s.active ? "Paused|Keskeytetty" : phases[s.state] || next;
  let html =
    '<header><a href="../index.html">← Digital services</a><div class="row">' +
    btn("lang", fi ? "English" : "Suomi") +
    btn("reset", "Reset|Alusta") +
    "</div></header>" +
    '<div class="hero"><small>FI &nbsp; / &nbsp; ' +
    t("EMPLOYMENT · SYNTHETIC CASE|TYÖLLISYYS · ESIMERKKI") +
    " &nbsp; · &nbsp; " +
    s.date +
    "</small><h1>" +
    t(role ? names[role] : pending) +
    "</h1><p>" +
    t(
      role
        ? "Only exchanges involving this participant are shown.|Vain tämän osapuolen tiedonvaihdot näkyvät."
        : s.issue ||
            "Employment, unemployment and return to work|Työllisyys, työttömyys ja paluu työelämään",
    ) +
    '</p><div class="row">' +
    select(
      "role",
      roleList.map((i) => names[i]),
      roleList.indexOf(role),
      "Perspective|Näkökulma",
    );
  if (!role && s.state === "start")
    html +=
      select("profile", profiles, s.p, "Profile|Profiili") +
      select("payer", ["Kela", names[8]], +(s.payer === 8), "Payer|Maksaja");
  if (!role && s.active && tab !== 5) {
    if (next) html += btn("act", next, true);
    if (["start", "future", "submit", "assess", "statement"].includes(s.state))
      html += btn(
        "guide",
        playing ? "Pause|Tauko" : "Run to next decision|Etene päätökseen",
      );
    if (s.state === "assess")
      html += btn("mismatch", "Missing mapping|Puuttuva vastaavuus");
    if (!s.help) html += btn("help", "Ask for help|Pyydä apua");
    html += btn("revoke", "Revoke mandate|Peru valtuus");
  }
  html +=
    "</div></div><nav>" +
    modes
      .map((l, i) =>
        role && ![1, 2, 3].includes(i) ? "" : btn("tab" + i, l, i === tab),
      )
      .join("") +
    "</nav>";
  if (!role && s.state === "monitor" && s.active && tab !== 5)
    html +=
      "<aside><h3>" +
      t("Report a change|Ilmoita muutos") +
      "</h3>" +
      income.map((k, i) => btn("income" + i, k)).join("") +
      btn("tab5", "Work or studies →|Työ tai opiskelu →", true) +
      "</aside>";
  if (!role && s.state === "confirm" && tab !== 5)
    html +=
      "<aside>" +
      t(
        "Check the end date and reason below. Confirm jobseeker registration and the benefit application together. For corrections, ask for help before confirming.|Tarkista päättymispäivä ja syy alta. Vahvista työnhakijaksi ilmoittautuminen ja etuushakemus yhdessä. Pyydä tarvittaessa korjausapua ennen vahvistusta.",
      ) +
      data(s.wallet[0].credentialSubject) +
      "</aside>";
  if (!role && s.help)
    html +=
      "<aside>" +
      t(
        "Assisted appointment · service desk or phone|Tukiaika · palvelupiste tai puhelin",
      ) +
      " " +
      s.log.find((x) => x.event === "AppointmentRequested").data.appointment +
      "</aside>";
  if ([1, 2, 3].includes(tab)) {
    html +=
      '<div class="row">' +
      btn("prev", "←") +
      btn("play", playing ? "Pause|Tauko" : "Replay|Toista") +
      btn("next", "→") +
      select(
        "speed",
        ["1×", "2×", "½×"],
        [1600, 800, 3200].indexOf(delay),
        "Speed|Nopeus",
      ) +
      " " +
      (e ? list.indexOf(e) + 1 : 0) +
      " / " +
      list.length +
      "</div>";
    if (e)
      html +=
        '<div class="rail">' +
        list
          .map((r, j) =>
            btn(
              "step" + j,
              "<small>" +
                r.n +
                " · " +
                t(stages[r.stage]) +
                "</small>" +
                title(r),
              r === e,
            ),
          )
          .join("") +
        "</div>";
    else
      html +=
        "<section>" +
        t("No exchanges yet|Ei vielä tiedonvaihtoa") +
        "</section>";
  }
  if (tab === 1 && !role)
    html +=
      "<aside>" +
      t(
        "Registration → statement and application in parallel → payer decision → monitoring|Ilmoittautuminen → lausunto ja hakemus rinnakkain → maksajan päätös → seuranta",
      ) +
      "</aside>";
  if (tab === 0 || tab === 1) {
    html +=
      '<div class="grid">' +
      stages
        .map((l, i) => {
          const items = list.filter((x) => x.stage === i);
          if (role && !items.length) return "";
          return (
            "<article><small>0" +
            (i + 1) +
            " · " +
            t(items.length ? "Recorded|Kirjattu" : "Pending|Odottaa") +
            "</small><h3>" +
            t(l) +
            "</h3>" +
            (tab ? items : items.slice(-1))
              .map(
                (x) =>
                  '<div class="line"><small>' +
                  edge(x) +
                  " · " +
                  x.at +
                  "</small>" +
                  t(x.why) +
                  "<br>" +
                  btn("step" + list.indexOf(x), title(x), x === e) +
                  "</div>",
              )
              .join("") +
            "</article>"
          );
        })
        .join("") +
      "</div>";
    if (!role && tab === 0)
      html +=
        "<h2>" +
        t("Your current situation|Oma tilannekuvasi") +
        "</h2><section>" +
        list
          .filter((x) => x.vc || x.event === "ClarificationRequested")
          .reverse()
          .map(
            (x) =>
              '<div class="line"><small>' +
              actor(x.from) +
              " · " +
              x.at +
              " · " +
              t(
                x.vc
                  ? status(x)
                  : s.log.some(
                        (a) => a.event === "ClarificationProvided" && a.n > x.n,
                      )
                    ? "Answered|Vastattu"
                    : "Open|Avoin",
              ) +
              "</small>" +
              btn(
                "step" + list.indexOf(x),
                x.vc ? vc(x.vc).type[1] : title(x),
              ) +
              Object.values(x.data).map(t).join(" · ") +
              "</div>",
          )
          .join("") +
        t(
          "Only supplied evidence is shown. Missing records are unknown.|Näytetään vain saadut tiedot. Puuttuvat tiedot ovat tuntemattomia.",
        ) +
        "</section>";
  }
  if (tab === 2 && e) {
    html += "<section>" + transaction(e) + "</section>";
    const subsequent = list.slice(pos + 1).find((x) => x.refs.includes(e.vc));
    if (subsequent)
      html +=
        "<aside>" +
        t("Reused by|Hyödynnetään seuraavaksi") +
        " " +
        btn("step" + list.indexOf(subsequent), title(subsequent)) +
        "</aside>";
    if (e.event === "IncomeReported")
      html +=
        '<div class="rail">' +
        Object.entries(e.data)
          .map(
            ([k, v]) =>
              '<article style="min-width:145px"><small>' +
              t(fields[k]) +
              "</small>" +
              v +
              "</article>",
          )
          .join("") +
        "</div>";
  }
  if (tab === 3 && e)
    html +=
      "<aside><small>" +
      t("Selected action|Valittu toiminto") +
      "</small><h3>" +
      edge(e) +
      "</h3>" +
      t(e.why) +
      " · " +
      t(
        e.human
          ? "Human review|Henkilökäsittely"
          : e.from === 0
            ? "Mandate checked|Valtuus tarkistettu"
            : "Provider policy|Palvelun säännöt",
      ) +
      "<p>" +
      t("Next recorded exchange|Seuraava kirjattu tapahtuma") +
      " · " +
      (list[pos + 1]
        ? title(list[pos + 1])
        : t(role ? "No further messages|Ei muita viestejä" : pending)) +
      "</p></aside>";
  if (tab === 3)
    html += list
      .slice(0, pos + 1)
      .reverse()
      .map(
        (x) =>
          "<article><small>" +
          edge(x) +
          " · " +
          t(
            x.human
              ? "Human|Henkilö"
              : [5, 9].includes(x.from)
                ? "Register|Rekisteri"
                : "Deterministic agent|Sääntöpohjainen agentti",
          ) +
          "</small><h3>" +
          t(x.why) +
          "</h3>" +
          btn("step" + list.indexOf(x), title(x)) +
          "</article>",
      )
      .join("");
  if (tab === 4)
    html +=
      "<h2>" +
      t("Personal wallet|Oma lompakko") +
      " · " +
      s.wallet.length +
      '</h2><div class="grid">' +
      list
        .filter((r) => r.vc)
        .reverse()
        .map(
          (x) =>
            "<article><small>" +
            actor(x.from) +
            " · " +
            t(status(x)) +
            "</small><h3>" +
            vc(x.vc).type[1] +
            "</h3>" +
            data(x.data) +
            btn("step" + list.indexOf(x), "Origin|Alkuperä") +
            (authentic(s.entries[x.vc].entry, x.from, s.date)
              ? "✓ Ed25519"
              : "!") +
            json(s.entries[x.vc].entry) +
            "</article>",
        )
        .join("") +
      "</div>";
  if (tab === 5 && s.active && s.state === "monitor") {
    const preview = act(s, "change", choice);
    html +=
      "<aside>" +
      t("Preview only · new messages|Esikatselu · uudet viestit") +
      "<p>" +
      preview.log
        .slice(s.log.length)
        .map((x) => edge(x) + " · " + title(x))
        .join("<br>") +
      "</p>" +
      t("Next action|Seuraava tehtävä") +
      " · " +
      t(options[preview.state]) +
      "</aside>";
  }
  if (tab === 5)
    html +=
      "<section><h2>" +
      t("What happens if…?|Entä jos…?") +
      "</h2>" +
      select(
        "choice",
        changes,
        choice,
        "Explore only · no filing|Kokeilu · ei lähetystä",
      ) +
      '<div class="grid"><article>' +
      t("Current case|Nykyinen tilanne") +
      "<h3>" +
      t(pending) +
      "</h3>" +
      s.wallet.length +
      " " +
      t("credentials|todistetta") +
      "</article><aside>" +
      t("Hypothetical review|Mahdollinen tarkistus") +
      "<h3>" +
      t(impacts[choice]) +
      "</h3>" +
      actor(2) +
      " → " +
      actor(s.payer) +
      "<p>" +
      t(
        "Check the service plan and benefit decision. Ask a specialist before committing.|Tarkista suunnitelma ja etuuspäätös. Kysy asiantuntijalta ennen päätöstä.",
      ) +
      "</p></aside></div>" +
      (s.state === "monitor" && s.active
        ? btn(
            "apply",
            "Record in active simulation|Kirjaa aktiiviseen simulaatioon",
            true,
          )
        : t(
            "Complete the initial case to apply changes.|Viimeistele alkuperäinen asia ennen muutoksia.",
          )) +
      "</section>";
  if (tab === 6) {
    const transfers = list.filter(
      (x) => x.from === 0 && x.to !== 0 && x.refs.length,
    );
    const keys = transfers.flatMap((x) => Object.keys(x.data));
    html +=
      "<aside><h3>" +
      t("Manual re-entry vs reuse|Uudelleen kirjaaminen ja uudelleenkäyttö") +
      "</h3>" +
      t(
        "If every evidence field had to be typed again|Jos jokainen todistekenttä syötettäisiin käsin",
      ) +
      " · " +
      keys.length +
      " → " +
      t("Entered by hand in demo|Demossa käsin syötetty") +
      " · 0</aside>";
  }
  if (tab === 6)
    html +=
      "<section><h2>" +
      t("Recorded in this run|Tämän ajon havainnot") +
      "</h2>" +
      [
        [
          "Customer actions|Asiakkaan toimet",
          list.filter((x) => !x.from && x.human).length,
        ],
        [
          "Evidence references|Todisteviitteet",
          list.flatMap((x) => x.refs).length,
        ],
        [
          "Clarifications|Selvityspyynnöt",
          list.filter((x) => x.event === "ClarificationRequested").length,
        ],
        ["Signed results (simulated)|Todisteet (simuloitu)", s.wallet.length],
      ]
        .map(([l, n]) => "<p>" + t(l) + " · <b>" + n + "</b></p>")
        .join("") +
      t(
        "Manual workshop reference only · navigation 55 min, registration 75 min. No national average or measured savings.|Työpajan viitearvot · ohjautuminen 55 min, ilmoittautuminen 75 min. Ei valtakunnallinen keskiarvo eikä mitattu säästö.",
      ) +
      "</section>";
  if (tab === 7)
    html +=
      '<div class="grid">' +
      names
        .map(
          (l, i) =>
            "<article><h3>" +
            t(l) +
            "</h3>" +
            list
              .filter((x) => [x.from, x.to].includes(i))
              .map((x) => btn("step" + list.indexOf(x), edge(x)))
              .join("") +
            "</article>",
        )
        .join("") +
      "</div>";
  app.innerHTML =
    html +
    "<small>" +
    t(
      "Illustrative rules · test signatures · no real filings or legal advice. Reset clears this session.|Esimerkkisäännöt · testiallekirjoitukset · ei oikeita hakemuksia eikä oikeusneuvontaa. Alustus tyhjentää istunnon.",
    ) +
    "</small>";
  const rail = app.querySelector(".rail"),
    active = rail?.querySelector(".on");
  if (active) rail.scrollLeft = active.offsetLeft - rail.offsetLeft - 40;
}
function stop() {
  clearInterval(clock);
  playing = false;
}
function run(c, v) {
  s = act(s, c, v);
  pos = s.log.length - 1;
}
app.onchange = (ev) => {
  stop();
  const k = ev.target.id,
    v = +ev.target.value;
  if (k === "profile") s = fresh(v, s.payer);
  if (k === "payer") s = fresh(s.p, v ? 8 : 3);
  if (k === "role") {
    role = [0, 1, 2, s.payer, 4, 6, 5, 7, 9][v];
    tab = role ? 3 : 0;
    pos = visible().length - 1;
  }
  if (k === "choice") choice = v;
  if (k === "speed") delay = [1600, 800, 3200][v];
  render();
};
app.onclick = (ev) => {
  const a = ev.target.closest("button")?.dataset.a;
  if (!a) return;
  const was = playing;
  stop();
  const n = +a.match(/\d+$/)?.[0];
  if (a === "reset") {
    s = fresh();
    tab = role = pos = choice = 0;
  }
  if (a === "lang") fi = !fi;
  if (a.startsWith("tab") && (!role || [1, 2, 3].includes(n))) tab = n;
  if (a.startsWith("step")) {
    tab = 2;
    pos = n;
  }
  if (a === "prev") pos = Math.max(0, pos - 1);
  if (a === "next") pos = Math.min(visible().length - 1, pos + 1);
  if (a === "play" && !was && visible().length) {
    playing = true;
    tab = 2;
    pos = 0;
    clock = setInterval(() => {
      if (pos + 1 >= visible().length) stop();
      else pos++;
      render();
    }, delay);
  }
  if (!role) {
    if (a === "guide" && !was) {
      tab = 2;
      const advance = () => {
        run(s.state);
        if (!["future", "submit", "assess", "statement"].includes(s.state))
          stop();
        render();
      };
      playing = true;
      clock = setInterval(advance, delay);
      advance();
    }
    if (a === "act") run(s.state);
    if (a.startsWith("income")) run("income", n);
    if (a === "apply") {
      run("change", choice);
      tab = 0;
    }
    if (["help", "revoke", "mismatch"].includes(a)) run(a);
  }
  render();
};
render();
