import { classify, envelope } from "./broker.ts";
import {
  actors,
  catalogue,
  eligible,
  fields,
  initial,
  order,
  pick,
  services,
  triggers,
  ns,
  type Service,
} from "./catalogue.ts";
import {
  date,
  identity,
  issue,
  key,
  mandate,
  permit,
  uid,
  verify,
  type Entry,
  type Mandate,
} from "./wallet.ts";
export const faults = [
  "None",
  "Unavailable provider",
  "Rejected application",
  "Missing evidence",
  "Conflicting records",
  "Incorrect register",
  "Delivery failure",
];
export function start(scene = 0, profile = 0) {
  const facts = { ...initial[scene] };
  if (scene === 1)
    Object.assign(facts, {
      children: profile === 1,
      abroad: profile === 2,
      address: profile === 2 ? "Harbour 8, Stockholm" : "Birch Lane 4, Turku",
    });
  const m = mandate(scene);
  const x = {
    scene,
    profile,
    m,
    facts,
    level: 5,
    day: 0,
    revision: 0,
    keys: {} as Record<string, string>,
    wallet: [] as Entry[],
    events: [] as any[],
    log: [] as any[],
    receipts: {} as Record<string, { fingerprint: string; id: string }>,
    queue: [] as string[],
    pending: "",
    phase: "",
    fault: faults[0],
    attempt: 0,
    approved: false,
    plan: [] as string[],
    blocked: [] as string[],
    rejected: [] as string[],
    nextCheck: 30,
  };
  x.keys.Wallet ??= key();
  x.wallet.push(
    issue(x.keys.Wallet, "Wallet", m.principal, "Mandate", m, 0, m.until),
  );
  return x;
}
export type State = ReturnType<typeof start>;
export const current = (x: State) => x.events.at(-1);
export function log(
  x: State,
  from: string,
  to: string,
  kind: string,
  text: string,
  data?: any,
) {
  x.log.push({
    day: x.day,
    from,
    to,
    kind,
    text,
    data,
    event: current(x)?.event.id,
  });
}
function store(
  x: State,
  issuer: string,
  type: string,
  claims: any,
  end = x.day + 365,
  subject = x.m.principal,
) {
  const e = issue(
    (x.keys[issuer] ??= key()),
    issuer,
    subject,
    type,
    claims,
    x.day,
    end,
  );
  x.wallet.push(e);
  return e;
}
export function edit(x: State, m: Mandate) {
  if (x.m.revoked) return;
  x.wallet
    .filter((e) => e.vc.type[1] === "Mandate")
    .forEach((e) => (e.status = "Replaced"));
  x.m = m;
  store(x, "Wallet", "Mandate", m, m.until);
  log(
    x,
    "Customer",
    "Mandate",
    "Policy",
    m.revoked
      ? "Authority withdrawn immediately."
      : "New mandate issued. Pending permissions will be checked again.",
    m,
  );
  if (m.revoked) publish(x, "MandateRevoked");
  else if (x.events.length) publish(x, "Review");
}
export function publish(
  x: State,
  type = triggers[x.scene],
  patch: Record<string, any> = {},
) {
  const def = catalogue.find((e) => e.type === type);
  if (!def) throw Error("Unknown event");
  const prior = current(x);
  if (x.phase && prior) prior.status = "Superseded";
  const before = pick(x.facts, Object.keys(patch));
  Object.assign(x.facts, patch);
  const event = envelope(x, type, x.revision + 1);
  if (classify(x, event)) return;
  x.revision++;
  x.events.push({ event, status: "Queued", recipient: x.m.agent });
  Object.assign(x, {
    phase: "deliver",
    pending: "",
    queue: [],
    plan: [],
    attempt: 0,
    approved: false,
    blocked: [],
  });
  log(
    x,
    def.publisher === "Wallet" ? "Wallet" : "Registers",
    "Events",
    "Event",
    def.definition + " recorded by " + def.publisher + ".",
    { before, after: patch },
  );
}
export function replay(x: State, old = false) {
  const e = x.events.at(old ? -2 : -1)?.event;
  if (!e) return;
  const reason = classify(x, e);
  if (reason) log(x, "Events", "Agent", "Filtered", reason, e);
}
export function advance(x: State, days = 30) {
  x.day += days;
  log(x, "Rules", "Agent", "Time", "Advanced to " + date(x.day).slice(0, 10));
  if (x.level === 5 && x.day >= x.nextCheck && x.events.length)
    publish(
      x,
      x.scene === 2 && x.facts.certificate <= x.day + 14
        ? "CertificateExpiring"
        : "DeadlineReached",
    );
  else if (x.phase) publish(x, "Review");
}
function finish(x: State, status: string, msg: string) {
  current(x).status = status;
  x.phase = "";
  x.pending = "";
  log(x, "Agent", "Customer", status, msg);
}
function retry(x: State) {
  if (++x.attempt >= 3)
    return finish(
      x,
      "Failed",
      "Three attempts failed. Repair the fault and review.",
    );
  log(
    x,
    "Events",
    "Agent",
    "Retry",
    "Temporary failure. Retry " + x.attempt + " scheduled.",
  );
}
function valid(x: State, e: Entry, issuer: string) {
  const trusted = x.wallet.find(
    (a) => a.vc.issuer === identity(issuer),
  )?.publicKey;
  return !!trusted && verify(e, x.day, issuer, trusted);
}
function evidence(x: State, k: string) {
  const [a, , type] = fields[k];
  return x.wallet.find(
    (e) =>
      e.vc.type[1] === type &&
      e.vc.credentialSubject[k] === x.facts[k] &&
      valid(x, e, actors[a]),
  );
}
export function decide(x: State, yes: boolean) {
  if (!x.pending) return;
  const id = x.pending;
  x.pending = "";
  log(
    x,
    "Customer",
    "Agent",
    "Decision",
    (yes ? "Approved " : "Rejected ") + id,
  );
  if (!yes) {
    x.rejected.push(id);
    x.queue.shift();
    x.phase = "prepare";
    x.blocked.push(id);
  } else {
    x.approved = true;
    x.phase = "present";
  }
}
export function step(x: State, manual = false) {
  if (!x.phase || x.pending) return;
  const r = current(x),
    m = x.m,
    ev = r.event;
  const allowed = (action: string, s?: Service) =>
    permit(
      m,
      x.scene,
      x.day,
      x.facts.country ?? (x.facts.abroad ? "SE" : "FI"),
      action,
      s,
    );
  const grant = x.wallet.find(
    (e) => e.vc.type[1] === "Mandate" && e.status === "Active",
  );
  if (
    !grant ||
    !valid(x, grant, "Wallet") ||
    JSON.stringify(grant.vc.credentialSubject) !==
      JSON.stringify({ id: m.principal, ...m })
  )
    return finish(
      x,
      "Denied",
      "Mandate signature, status or validity check failed.",
    );
  if (!m.subscriptions.includes(ev.type) || !allowed("read"))
    return finish(
      x,
      "Denied",
      "Mandate, jurisdiction or subscription does not allow access.",
    );
  if (x.level === 0 && !manual) return;
  const agent = x.level === 0 ? "Customer" : "Agent";
  if (x.phase === "deliver") {
    if (x.fault === "Delivery failure") return retry(x);
    r.status = "Delivered";
    x.phase = "evidence";
    return log(
      x,
      "Events",
      agent,
      "Delivered",
      ev.type + " received. The notification contains no changed facts.",
      ev,
    );
  }
  if (x.phase === "evidence") {
    log(
      x,
      "Mandate",
      agent,
      "Authority",
      "Mandate checked for " + m.purpose + ". Read access granted.",
    );
    if (x.level !== 1) {
      const needed = Object.keys(x.facts).filter((k) =>
        services.some(
          (s) =>
            s.scene === x.scene &&
            m.scope.includes(s.id) &&
            Object.hasOwn(s.when, k),
        ),
      );
      for (const k of needed) {
        if (
          evidence(x, k) ||
          (k === "certificate" && x.facts[k] <= x.day) ||
          faults.slice(3, 6).includes(x.fault)
        )
          continue;
        const [a, , type] = fields[k];
        for (const e of x.wallet)
          if (e.status === "Active" && Object.hasOwn(e.vc.credentialSubject, k))
            e.status = "Replaced";
        log(
          x,
          agent,
          "Registers",
          "Request",
          "Requesting " + k + " from " + actors[a],
        );
        const entry = store(
          x,
          actors[a],
          type,
          { [k]: x.facts[k] },
          k === "certificate" ? x.facts[k] : x.day + 365,
          x.scene === 0 ? identity("Elli Demo") : m.principal,
        );
        log(
          x,
          "Registers",
          "Wallet",
          "Issued",
          actors[a] + " confirmed " + k + " = " + x.facts[k],
          entry.vc,
        );
      }
    }
    x.phase = "discover";
    return;
  }
  if (x.phase === "discover") {
    const all = services.filter(
      (s) => s.scene === x.scene && s.events.includes(ev.type),
    );
    const assessed = { ...x.facts };
    if (x.level !== 1)
      for (const k of Object.keys(assessed)) {
        const proof = evidence(x, k);
        if (proof) assessed[k] = proof.vc.credentialSubject[k];
      }
    const list = order(all.filter((s) => eligible(s, assessed, x.day)));
    x.plan = list.map((s) => s.id);
    x.queue = [...x.plan];
    if (x.scene === 2)
      for (const k of Object.keys(x.facts))
        if (!x.facts[k] || (k === "certificate" && x.facts[k] <= x.day))
          x.blocked.push("Update " + k);
    for (const id of Object.keys(x.receipts))
      if (!x.plan.includes(id)) invalidate(x, id);
    log(
      x,
      "Rules",
      "Catalogue",
      "Plan",
      "Found " +
        list.length +
        " applicable services. " +
        list.map((s) => s.name).join(" → "),
      {
        facts: { ...x.facts },
        rules: all.map((s) => [s.id, s.when]),
        obstacles: x.blocked.slice(),
      },
    );
    if (x.level === 1)
      return finish(
        x,
        "Assisted",
        "Review the suggestions and select a higher level to prepare them.",
      );
    x.phase = "prepare";
    return;
  }
  const s = services.find((s) => s.id === x.queue[0]);
  if (!s) {
    x.nextCheck = x.day + 30;
    const expiries = Object.values(x.receipts)
      .map((r) => x.wallet.find((e) => e.vc.id === r.id))
      .filter((e) => e && e.status === "Active")
      .map(
        (e) => (Date.parse(e!.vc.validUntil) - Date.parse(date(0))) / 86400000,
      )
      .filter((d) => d > x.day);
    x.nextCheck = Math.min(x.nextCheck, ...expiries);
    if (x.level === 2 && !x.blocked.length)
      return finish(
        x,
        "Prepared",
        "Evidence prepared. Choose supervised mode to review submissions.",
      );
    if (x.scene === 2 && x.facts.certificate > x.day + 14)
      x.nextCheck = Math.min(x.nextCheck, x.facts.certificate - 14);
    return finish(
      x,
      x.blocked.length ? "Attention" : "Completed",
      x.blocked.length
        ? "Please resolve " + x.blocked.join(", ")
        : "All applicable services handled. " +
            (x.level === 5 ? "Next review on day " + x.nextCheck + "." : ""),
    );
  }
  const skip = (why: string, blocked = true) => {
    if (blocked) x.blocked.push(s.id);
    x.queue.shift();
    x.phase = "prepare";
    x.approved = false;
    log(
      x,
      "Mandate",
      agent,
      blocked ? "Blocked" : "Unchanged",
      s.name + " · " + why,
    );
  };
  if (!allowed("prepare", s))
    return skip("outside authority or spending limit");
  if (x.level === 2 && s.depends.some((d) => !x.receipts[d])) {
    log(
      x,
      "Catalogue",
      agent,
      "Draft",
      s.name + " awaits " + s.depends.join(", "),
    );
    x.queue.shift();
    return;
  }
  const deps = s.depends.map((d) => x.receipts[d]?.id);
  if (
    deps.some(
      (id) =>
        !id ||
        !x.wallet.some(
          (e) =>
            e.vc.id === id &&
            valid(
              x,
              e,
              services.find((v) => v.outcome === e.vc.type[1])!.provider,
            ),
        ),
    )
  )
    return skip("waiting for prerequisite evidence");
  const claims = pick(
    x.facts,
    s.required.map((a) => a.key),
  );
  const fingerprint = JSON.stringify([claims, deps]);
  const existing = x.receipts[s.id];
  if (
    existing?.fingerprint === fingerprint &&
    x.wallet.some((e) => e.vc.id === existing.id && valid(x, e, s.provider))
  )
    return skip("current receipt still covers these facts", false);
  invalidate(x, s.id);
  if (s.id === "A1" && existing)
    log(
      x,
      "Rules",
      "Agent",
      "Renewal",
      "The previous PD A1 no longer covers the assignment. A replacement is needed.",
    );
  if (
    x.fault === "Missing evidence" ||
    x.fault === "Conflicting records" ||
    x.fault === "Incorrect register"
  )
    return skip(x.fault + " — correct the register and review");
  for (const a of s.required) {
    if (a.meaning !== ns + a.key || claims[a.key] == null)
      return skip("missing semantic match");
    if (!evidence(x, a.key)) {
      for (const e of x.wallet)
        if (e.status === "Active" && a.key in e.vc.credentialSubject)
          e.status = "Replaced";
      log(
        x,
        agent,
        "Registers",
        "Request",
        "Requesting " + a.key + " from " + a.issuer,
      );
      const e = store(
        x,
        a.issuer,
        a.credential,
        { [a.key]: claims[a.key] },
        a.key === "certificate" ? claims[a.key] : x.day + 365,
        x.scene === 0 ? identity("Elli Demo") : m.principal,
      );
      if (!evidence(x, a.key)) return skip("invalid evidence");
      return log(
        x,
        "Registers",
        "Wallet",
        "Issued",
        a.issuer + " confirmed " + a.key + " = " + claims[a.key],
        e.vc,
      );
    }
  }
  const target = s.privateSector ? "Private" : "Public";
  if (x.phase === "prepare") {
    log(
      x,
      "Semantics",
      agent,
      "Prepared",
      s.name + " · evidence matched and verified.",
      s.required,
    );
    if (x.level === 2) {
      x.queue.shift();
      return;
    }
    if (!allowed("submit", s) || !allowed("present", s))
      return skip("submission or presentation forbidden");
    if (s.approval || m.approval || x.level <= 3) {
      x.pending = s.id;
      return log(
        x,
        agent,
        "Customer",
        "Approval",
        s.name + " requires your decision.",
      );
    }
    x.phase = "present";
    return;
  }
  if (
    !allowed("submit", s) ||
    !allowed("present", s) ||
    ((s.approval || m.approval || x.level <= 3) && !x.approved)
  )
    return skip("permission missing");
  if (x.phase === "present") {
    const ids = s.required.map((a) => {
      const e = evidence(x, a.key)!;
      if (e.presentations.length)
        log(x, "Wallet", target, "Reuse", "Reused " + a.key);
      e.presentations.push(s.id);
      return e.vc.id;
    });
    x.phase = "submit";
    return log(
      x,
      "Wallet",
      target,
      "Presentation",
      "Shared verified attributes with " + s.provider,
      { ids, claims, deps, verified: true },
    );
  }
  if (x.fault === "Unavailable provider") return retry(x);
  if (x.fault === "Rejected application")
    return skip("provider rejected application");
  log(
    x,
    agent,
    target,
    "Submitted",
    s.name + " authorised under the current mandate.",
    { id: s.id, approved: x.approved },
  );
  const e = store(
    x,
    s.provider,
    s.outcome,
    {
      result: "Accepted",
      reference: ev.id,
      service: s.id,
      ...(s.id === "A1"
        ? { coveredDays: x.facts.days, workCountry: x.facts.country }
        : {}),
    },
    s.id === "A1" ? x.day + x.facts.days : x.day + 365,
  );
  x.receipts[s.id] = { fingerprint, id: e.vc.id };
  log(
    x,
    target,
    "Wallet",
    "Result",
    s.outcome + " stored in your wallet.",
    e.vc,
  );
  const outcome = {
    ...ev,
    id: uid(),
    source: identity(s.provider),
    type: "OutcomeIssued",
    causationid: ev.id,
  };
  r.results ??= [];
  r.results.push(outcome);
  log(
    x,
    target,
    "Events",
    "Outcome",
    s.provider + " reported a new outcome.",
    outcome,
  );
  if (m.subscriptions.includes("OutcomeIssued")) {
    const affected = services.filter(
      (t) => t.depends.includes(s.id) && x.plan.includes(t.id),
    );
    if (affected.length)
      log(
        x,
        "Events",
        "Agent",
        "Dependency",
        "Evidence now available for " + affected.map((t) => t.name).join(", "),
        outcome,
      );
  }
  x.queue.shift();
  x.phase = "prepare";
  x.approved = false;
  x.attempt = 0;
}
function invalidate(x: State, id: string) {
  const old = x.wallet.find((e) => e.vc.id === x.receipts[id]?.id);
  if (old?.status === "Active") old.status = "Replaced";
  delete x.receipts[id];
}
