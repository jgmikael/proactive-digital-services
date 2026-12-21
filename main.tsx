import { languages } from "./copy";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { get, set } from "idb-keyval";
import {
  ArrowRight,
  Landmark,
  Wallet,
  AudioLines,
  UserRound,
  Bot,
  ShieldCheck,
  Network,
  Layers3,
  Scale,
  Building2,
  Library,
  Play,
  RotateCcw,
  BriefcaseBusiness,
  House,
  FileCheck2,
} from "lucide-react";
import {
  initial,
  catalogue,
  fields,
  levels,
  ns,
  profiles,
  scenarios,
  services,
  topics,
  triggers,
} from "./core/catalogue";
import { actions, date, verify } from "./core/wallet";
import {
  advance,
  decide,
  edit,
  faults,
  publish,
  replay,
  start,
  step,
  type State,
} from "./core/engine";
import "./style.css";
const title = "Proactive, continuously operating digital services";

const nodes = [
  "Customer",
  "Mandate",
  "Wallet",
  "Registers",
  "Events",
  "Agent",
  "Catalogue",
  "Rules",
  "Semantics",
  "Public",
  "Private",
];
const icons = [
  UserRound,
  ShieldCheck,
  Wallet,
  Landmark,
  AudioLines,
  Bot,
  Library,
  Scale,
  Network,
  Layers3,
  Building2,
];
const positions = [
  [300, 48],
  [107, 48],
  [493, 48],
  [107, 161],
  [107, 274],
  [300, 161],
  [300, 274],
  [493, 274],
  [300, 387],
  [493, 161],
  [493, 387],
];
const roles = [
  "Sets boundaries and approves exceptions",
  "Checks authority before each action",
  "Stores signed evidence",
  "Maintains authoritative facts",
  "Routes minimal notifications",
  "Plans services and coordinates evidence",
  "Lists providers and requirements",
  "Tests conditions and dependencies",
  "Matches attribute identifiers",
  "Processes government transactions",
  "Processes commercial transactions",
];
const pretty = (o: any) => <pre>{JSON.stringify(o, null, 2)}</pre>;
function download(name: string, data: any) {
  return (
    <a
      download={name}
      href={
        "data:application/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(data, null, 2))
      }
    >
      Download {name}
    </a>
  );
}
function MapView({ x, home = false }: { x: State; home?: boolean }) {
  const [node, select] = useState(5);
  const last = x.log.at(-1),
    a = nodes.indexOf(last?.from),
    b = nodes.indexOf(last?.to);
  const color =
    last?.kind === "Event" || last?.kind === "Delivered"
      ? "#f79457"
      : last?.kind === "Presentation"
        ? "#b59bfd"
        : "#53efcf";
  function line(i: number, j: number, live = false) {
    const [u, v] = positions[i],
      [w, z] = positions[j];
    return (
      <g key={live ? x.log.length : i + "-" + j}>
        <line
          x1={u}
          y1={v}
          x2={w}
          y2={z}
          stroke={live ? color : "#456181"}
          strokeWidth={live ? 3 : 1.6}
          strokeDasharray={live ? "6 4" : "4 5"}
        />
        {live && (
          <circle r="6" fill={color}>
            <animateMotion
              dur="1.25s"
              repeatCount="indefinite"
              path={"M" + u + " " + v + " L" + w + " " + z}
            />
          </circle>
        )}
      </g>
    );
  }
  return (
    <div className="map">
      <svg viewBox="0 0 600 440" aria-label="Interactive ecosystem">
        {[
          [0, 1],
          [0, 2],
          [0, 5],
          [1, 3],
          [2, 5],
          [3, 4],
          [4, 5],
          [5, 6],
          [5, 9],
          [6, 7],
          [6, 8],
          [6, 4],
          [7, 10],
          [9, 7],
          [8, 10],
          [2, 9],
          [3, 5],
        ].map(([i, j]) => line(i, j))}
        {home ? line(4, 5, true) : a >= 0 && b >= 0 && line(a, b, true)}
        {nodes.map((name, i) => {
          const [u, v] = positions[i],
            Icon = icons[i],
            focus = node === i || (!home && i === b);
          return (
            <g
              key={name}
              transform={"translate(" + u + " " + v + ")"}
              role="button"
              aria-label={name}
              tabIndex={0}
              onClick={() => select(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter") select(i);
              }}
            >
              <rect
                x="-76"
                y="-35"
                width="152"
                height="70"
                rx="14"
                fill={focus ? "#9af2db" : "#193857"}
                stroke={focus ? "#acffeb" : "#517394"}
              />
              <Icon x="-12" y="-24" color={focus ? "#103451" : "#8de7db"} />
              <text
                textAnchor="middle"
                y="21"
                fontSize="16"
                fill={focus ? "#103451" : "white"}
              >
                {name}
              </text>
            </g>
          );
        })}
      </svg>
      <small>
        {nodes[node]} · {roles[node]} ·{" "}
        {x.log.filter((l) => [l.from, l.to].includes(nodes[node])).length}{" "}
        messages
      </small>
      {!home && (
        <details className="inspect">
          <summary>Inspect {nodes[node]}</summary>
          {pretty(
            [
              x.m.principal,
              x.m,
              x.wallet.map((e) => e.vc.type[1]),
              x.facts,
              x.events.map((e) => e.status),
              { plan: x.plan, remaining: x.queue },
              services.filter((s) => s.scene === x.scene).map((s) => s.name),
              x.blocked,
              Object.keys(x.facts).map((k) => ns + k),
              x.log.filter((l) => l.to === "Public").slice(-2),
              x.log.filter((l) => l.to === "Private").slice(-2),
            ][node],
          )}
        </details>
      )}
    </div>
  );
}
function App({ seed }: { seed: State }) {
  const [language, translate] = useState<keyof typeof languages>("English");
  const { tabs, citizen, business, explore, intro } = languages[language];
  const [x, update] = useState(seed),
    [tab, show] = useState(-1),
    [playing, run] = useState(!!seed.phase && !seed.pending),
    [speed, pace] = useState(350),
    [guided, guide] = useState(true),
    [minutes, estimate] = useState(15),
    [word, choose] = useState("country");
  function change(f: (y: State) => void) {
    update((prev) => {
      const y = structuredClone(prev);
      f(y);
      return y;
    });
  }
  useEffect(() => {
    set("demo2", x).catch(() => {});
  }, [x]);
  useEffect(() => {
    if (playing && x.phase && !x.pending && x.level !== 0) {
      const t = setTimeout(() => change((y) => step(y)), speed);
      return () => clearTimeout(t);
    } else run(false);
  }, [playing, x, speed]);
  function reset(i = x.scene, p = 0) {
    update(start(i, p));
    run(false);
    show(0);
  }
  function send(type = triggers[x.scene], patch = {}) {
    change((y) => publish(y, type, patch));
    run(true);
  }
  const m = x.m,
    pending = services.find((s) => s.id === x.pending),
    scene = x.scene,
    local = services.filter((s) => s.scene === scene);
  function policy(p: any) {
    change((y) => edit(y, { ...y.m, ...p }));
    run(true);
  }
  const counts = (kind: string) => x.log.filter((l) => l.kind === kind).length;
  const executed = counts("Submitted"),
    automatic = x.log.filter(
      (l) => l.kind === "Submitted" && !l.data.approved && l.from === "Agent",
    ).length;
  const metrics = {
    "Events received": counts("Delivered"),
    "Services identified": x.plan.length,
    "Services executed": executed,
    "Credentials obtained": counts("Issued") + counts("Result"),
    "Evidence reused": counts("Reuse"),
    "Automated transactions": automatic,
    "Customer decisions": counts("Decision"),
    "Pending approvals": +!!pending,
    Outstanding: x.queue.length + x.blocked.length,
    "Completed processes": counts("Completed"),
    "Failed processes": counts("Failed"),
    Automation: (executed ? Math.round((100 * automatic) / executed) : 0) + "%",
  };
  const activity = (n = Infinity) => (
    <div className="feed">
      {x.log
        .slice()
        .reverse()
        .slice(0, n)
        .map((l, i) => (
          <details key={x.log.length - i}>
            <summary>
              <small>
                DAY {l.day} · {l.kind}
              </small>
              <br />
              {l.text}
            </summary>
            {pretty(l)}
          </details>
        ))}
    </div>
  );
  return (
    <>
      <header>
        <button className="brand" onClick={() => show(-1)}>
          <Network /> Nordic Services Lab
        </button>
        <small>● Deterministic agent · Synthetic data</small>
        <select
          aria-label="Navigation language"
          value={language}
          onChange={(e) => translate(e.target.value as keyof typeof languages)}
        >
          {Object.keys(languages).map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </header>
      {tab < 0 ? (
        <>
          <section className="hero">
            <article>
              <small>
                EUROPEAN DIGITAL SERVICES &nbsp; / &nbsp; EXPERIMENT 01
              </small>
              <h1>
                Proactive, continuously operating <em>digital services</em>
              </h1>
              <p>{intro}</p>
              <p>
                <a
                  style={{ color: "#10304a", fontWeight: 700 }}
                  href={
                    "./finland/index.html?lang=" +
                    (language === "Suomi" ? "fi" : "en")
                  }
                >
                  {language === "Suomi"
                    ? "Suomi · Työllisyys, työttömyys ja paluu työelämään →"
                    : "Finland · Employment, unemployment and return to work →"}
                </a>
              </p>
              <button className="go" onClick={() => reset(1)}>
                {citizen} <ArrowRight />
              </button>{" "}
              <button onClick={() => reset(0)}>
                {business} <ArrowRight />
              </button>
              <p>
                <button className="link" onClick={() => show(0)}>
                  {explore} →
                </button>
              </p>
            </article>
            <MapView x={x} home />
          </section>
          <main>
            <h2>One change. Many connected services.</h2>
            <div className="cards">
              {scenarios.map((s, i) => {
                const Icon = [BriefcaseBusiness, House, FileCheck2][i];
                return (
                  <button key={i} onClick={() => reset(i)}>
                    <Icon />
                    <h3>{s}</h3>
                    {
                      [
                        "Coordinate a Finnish employer’s temporary assignment for a Swedish resident.",
                        "Move once and see which providers need updated information.",
                        "Keep a company ready to bid while evidence changes.",
                      ][i]
                    }
                    <b>Try scenario →</b>
                  </button>
                );
              })}
            </div>
            <p>
              Citizens can share evidence once. Businesses can track deadlines.
              Authorities can verify facts directly. Society benefits from fewer
              repeated administrative tasks.
            </p>
          </main>
        </>
      ) : (
        <main>
          <small>{title}</small>
          <div className="row">
            <select
              aria-label="Scenario"
              value={scene}
              onChange={(e) => reset(+e.target.value)}
            >
              {scenarios.map((s, i) => (
                <option value={i} key={s}>
                  {s}
                </option>
              ))}
            </select>
            {scene === 1 && (
              <select
                aria-label="Profile"
                value={x.profile}
                onChange={(e) => reset(1, +e.target.value)}
              >
                {profiles.map((s, i) => (
                  <option value={i} key={s}>
                    {s}
                  </option>
                ))}
              </select>
            )}
            <select
              aria-label="Automation"
              value={x.level}
              onChange={(e) => {
                const level = +e.target.value;
                change((y) => {
                  y.level = level;
                  if (y.events.length) publish(y, "Review");
                });
                run(true);
              }}
            >
              {levels.map((s, i) => (
                <option key={s} value={i}>
                  {i} · {s}
                </option>
              ))}
            </select>
            <button onClick={() => guide(!guided)}>
              {guided ? "Guided tour" : "Free exploration"}
            </button>
            <button onClick={() => reset(scene, x.profile)}>
              <RotateCcw /> Reset
            </button>
          </div>
          <nav>
            {tabs.map((t, i) => (
              <button key={t} aria-current={tab === i} onClick={() => show(i)}>
                {t}
                {i === 1 ? " " + x.wallet.length : ""}
              </button>
            ))}
          </nav>
          {pending && (
            <aside role="alert">
              <strong>
                {pending.name} · €{pending.fee}
              </strong>{" "}
              {pending.provider} needs your decision.{" "}
              <button
                className="go"
                onClick={() => {
                  change((y) => decide(y, true));
                  run(true);
                }}
              >
                Approve
              </button>{" "}
              <button
                onClick={() => {
                  change((y) => decide(y, false));
                  run(true);
                }}
              >
                Reject
              </button>
            </aside>
          )}
          {tab === 0 && (
            <>
              {guided && (
                <p className="hint">
                  {!x.events.length
                    ? [
                        "Register a 90-day Norwegian assignment for Elli Demo. Watch the business wallet collect evidence.",
                        "Register the move and review the new insurance premium.",
                        "Publish a tender. Review the dossier before authorising submission.",
                      ][scene]
                    : x.level === 0
                      ? "Use Step to perform each activity yourself."
                      : x.phase
                        ? "Follow the activity feed. Open any message to inspect the data."
                        : [
                            "Extend the assignment and watch which receipts remain valid.",
                            "Switch household profile to compare service paths.",
                            "Change tax compliance and check which evidence must be restored.",
                          ][scene]}
                </p>
              )}
              <div className="row panel">
                <button
                  className="go"
                  disabled={!!x.phase}
                  onClick={() =>
                    send(x.events.length ? "Review" : triggers[scene])
                  }
                >
                  <Play />
                  {x.events.length
                    ? "Review now"
                    : [
                        "Register employment",
                        "Register move",
                        "Publish opportunity",
                      ][scene]}
                </button>
                <button
                  disabled={!x.phase || !!pending || !x.level}
                  onClick={() => run(!playing)}
                >
                  {playing ? "Pause" : "Resume"}
                </button>
                <button
                  disabled={!x.phase || !!pending}
                  onClick={() => {
                    run(false);
                    change((y) => step(y, true));
                  }}
                >
                  Step
                </button>
                <select
                  aria-label="Speed"
                  value={speed}
                  onChange={(e) => pace(+e.target.value)}
                >
                  {[1200, 350, 50, 5].map((t, i) => (
                    <option key={t} value={t}>
                      {["Slow", "Normal", "Fast", "Instant"][i]}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    change((y) => advance(y));
                    run(true);
                  }}
                >
                  +30 days
                </button>
                <small>{date(x.day).slice(0, 10)}</small>
              </div>
              <div className="split">
                <MapView x={x} />
                <article className="panel">
                  <small>
                    LIVE ACTIVITY &nbsp; / &nbsp;{" "}
                    {x.events.at(-1)?.status ?? "READY"}
                  </small>
                  <h2>{scene === 1 ? "Aino Demo" : "Northstar Oy"}</h2>
                  <div aria-live="polite">
                    {x.log.length ? (
                      activity(6)
                    ) : (
                      <p>
                        Waiting for a change in the register. Your mandate is{" "}
                        {m.revoked ? "revoked" : "available"}.
                      </p>
                    )}
                  </div>
                </article>
              </div>
              <div className="panel">
                <h3>Change circumstances</h3>
                <div className="row">
                  {Object.entries(x.facts).map(([k, v]) => {
                    const value =
                      typeof v === "boolean"
                        ? !v
                        : typeof v === "number"
                          ? k === "certificate"
                            ? Math.max(v, x.day) + 30
                            : v + (k === "board" ? 1 : 30)
                          : k === "address"
                            ? v.startsWith("Lake")
                              ? "Pine 12, Espoo"
                              : "Lake 1, Helsinki"
                            : k === "tender"
                              ? v + "A"
                              : k === "residence"
                                ? v === "SE"
                                  ? "FI"
                                  : "SE"
                                : v === "NO"
                                  ? "DK"
                                  : "NO";
                    return (
                      <button
                        key={k}
                        onClick={() =>
                          send(
                            k === "employed" && !value
                              ? "EmploymentTerminated"
                              : fields[k][1],
                            { [k]: value },
                          )
                        }
                      >
                        {(
                          {
                            employed: v ? "Terminate employment" : "Rehire",
                            country: "Change work country",
                            days: "Extend assignment · days",
                            board: "Board revision",
                            rights: "Representation rights",
                            tax: "Tax compliance",
                            certificate: "Certificate valid through day",
                            clear: "Exclusion check passed",
                          } as Record<string, string>
                        )[k] ?? k}{" "}
                        · {String(v)} → {String(value)}
                      </button>
                    );
                  })}
                  {scene === 2 && (
                    <button
                      onClick={() =>
                        send("CertificateRevoked", { certificate: 0 })
                      }
                    >
                      Revoke certificate
                    </button>
                  )}
                </div>
                <p>
                  Next automatic review ·{" "}
                  {x.level === 5 && !x.m.revoked ? "day " + x.nextCheck : "off"}
                </p>
                {scene === 2 && (
                  <details>
                    <summary>Readiness checklist</summary>
                    {Object.entries(x.facts).map(([k, v]) => (
                      <p key={k}>
                        {fields[k][3]} ·{" "}
                        {k === "certificate"
                          ? v <= x.day
                            ? "Expired or revoked — obtain current evidence"
                            : v <= x.day + 14
                              ? "Renewal due"
                              : "Valid"
                          : !v
                            ? "Action required"
                            : "Confirmed"}{" "}
                        · {String(v)}
                      </p>
                    ))}
                  </details>
                )}
                <p>Plan · {x.plan.join(" → ") || "Awaiting discovery"}</p>
                {x.blocked.length > 0 && (
                  <p>Needs attention · {x.blocked.join(", ")}</p>
                )}
                <details open={!guided}>
                  <summary>Test exceptions and corrections</summary>
                  <select
                    aria-label="Fault"
                    value={x.fault}
                    onChange={(e) => {
                      const f = e.target.value;
                      change((y) => (y.fault = f));
                    }}
                  >
                    {faults.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                  <button onClick={() => change((y) => replay(y))}>
                    Duplicate
                  </button>
                  <button onClick={() => change((y) => replay(y, true))}>
                    Older event
                  </button>
                  <button
                    onClick={() => {
                      change((y) => {
                        y.fault = "None";
                        publish(y, "Correction", initial[y.scene]);
                      });
                      run(true);
                    }}
                  >
                    Correct to initial facts
                  </button>
                </details>
              </div>
            </>
          )}
          {tab === 1 && (
            <>
              <h2>{scene === 1 ? "Personal" : "Business"} wallet</h2>
              <p>
                {m.principal} · Ed25519 test signatures · Simulated disclosure
              </p>
              {x.wallet.map((e, i) => {
                const v = e.vc,
                  issuer = decodeURIComponent(v.issuer.slice(9)),
                  ok = verify(e, x.day, issuer, e.publicKey);
                return (
                  <details key={v.id}>
                    <summary>
                      {v.type[1]} · {issuer} ·{" "}
                      {ok
                        ? "Verified"
                        : e.status === "Active"
                          ? "Expired or invalid"
                          : e.status}
                    </summary>
                    <p>
                      {v.credentialSubject.id} · {v.validFrom.slice(0, 10)} to{" "}
                      {v.validUntil.slice(0, 10)}
                    </p>
                    <p>Semantic profile · {ns + v.type[1]}</p>
                    <p>
                      Presented to {e.presentations.join(", ") || "no services"}
                    </p>
                    {Object.keys(v.credentialSubject)
                      .filter((k) => fields[k])
                      .map((k) => (
                        <button
                          key={k}
                          onClick={() => {
                            choose(k);
                            show(5);
                          }}
                        >
                          {fields[k][3]} · {String(v.credentialSubject[k])} →
                        </button>
                      ))}
                    <details>
                      <summary>JSON-LD credential</summary>
                      {pretty(v)}
                    </details>
                    <details>
                      <summary>JSON evidence record</summary>
                      {pretty(e)}
                    </details>
                    {download(v.type[1] + ".jsonld", v)}{" "}
                    {ok && (
                      <button
                        onClick={() =>
                          v.type[1] === "Mandate"
                            ? policy({ revoked: true })
                            : (() => {
                                change((y) => {
                                  y.wallet[i].status = "Revoked";
                                  y.log.push({
                                    day: y.day,
                                    kind: "Revoked",
                                    text: v.type[1] + " revoked",
                                    from: "Wallet",
                                    to: "Agent",
                                  });
                                  if (y.level === 5) publish(y, "Review");
                                });
                                run(true);
                              })()
                        }
                      >
                        Revoke
                      </button>
                    )}
                  </details>
                );
              })}
            </>
          )}
          {tab === 2 && (
            <>
              <h2>
                Authority to act · {m.revoked ? "Revoked" : "Active mandate"}
              </h2>
              <fieldset disabled={m.revoked}>
                <p>
                  {m.principal} → {m.agent} · {m.purpose}
                </p>
                {(["limit", "from", "until"] as const).map((k) => (
                  <label key={k}>
                    {k === "limit" ? "Spending cap €" : "Day " + k}
                    <input
                      type="number"
                      min="0"
                      max="36500"
                      value={m[k]}
                      onChange={(e) =>
                        policy({
                          [k]: Math.min(
                            36500,
                            Math.max(0, Number(e.target.value) || 0),
                          ),
                        })
                      }
                    />
                  </label>
                ))}
                <label>
                  <input
                    type="checkbox"
                    checked={m.approval}
                    onChange={() => policy({ approval: !m.approval })}
                  />
                  Always require approval
                </label>
                {Object.entries({
                  actions,
                  scope: local.map((s) => s.id),
                  categories: ["Public", "Private"],
                  countries: ["FI", "SE", "NO", "DK", "IS"],
                  subscriptions: topics,
                }).map(([k, vals]) => {
                  const arr = (m as any)[k] as string[];
                  return (
                    <section key={k}>
                      <h3>{k}</h3>
                      {vals.map((v) => (
                        <label key={v}>
                          <input
                            type="checkbox"
                            checked={arr.includes(v)}
                            onChange={() =>
                              policy({
                                [k]: arr.includes(v)
                                  ? arr.filter((a) => a !== v)
                                  : [...arr, v],
                              })
                            }
                          />
                          {v}
                        </label>
                      ))}
                    </section>
                  );
                })}
                <button
                  className="danger"
                  onClick={() => policy({ revoked: true })}
                >
                  Revoke mandate
                </button>
              </fieldset>
            </>
          )}
          {tab === 3 && (
            <>
              <h2>Event monitor</h2>
              {x.events
                .slice()
                .reverse()
                .map((r) => (
                  <details key={r.event.id}>
                    <summary>
                      {r.event.type} · {r.status} · {r.event.time.slice(0, 10)}
                    </summary>
                    {pretty(r)}
                  </details>
                ))}
              <details>
                <summary>Event catalogue</summary>
                {pretty(catalogue)}
              </details>
            </>
          )}
          {tab === 4 && (
            <>
              <h2>Service catalogue</h2>
              {services.map((s) => (
                <details key={s.id}>
                  <summary>
                    {s.name} · {s.provider}
                  </summary>
                  <p>
                    Produces {s.outcome} · Depends on{" "}
                    {s.depends.join(", ") || "no prior transactions"}
                  </p>
                  {s.required.map((a) => (
                    <button
                      key={a.key}
                      onClick={() => {
                        choose(a.key);
                        show(5);
                      }}
                    >
                      {a.key} · {a.issuer} →
                    </button>
                  ))}
                  {pretty(s)}
                </details>
              ))}
            </>
          )}
          {tab === 5 && (
            <>
              <h2>Common meaning across organisations</h2>
              <div className="row">
                {Object.keys(fields).map((k) => (
                  <button
                    aria-current={word === k}
                    key={k}
                    onClick={() => choose(k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <article className="panel">
                <h3>{fields[word][3]}</h3>
                <p>{ns + word}</p>
                <p>
                  {fields[word][1]} → {fields[word][2]} credential →{" "}
                  {services
                    .filter((s) =>
                      s.required.some((a) => a.meaning === ns + word),
                    )
                    .map((s) => s.name)
                    .join(" · ")}
                </p>
                <p>
                  Required value type ·{" "}
                  {typeof Object.assign({}, ...initial)[word]}. The issuer and
                  signed value must match the service requirement and the
                  current register record.
                </p>
                {pretty(
                  x.wallet
                    .filter((e) => word in e.vc.credentialSubject)
                    .map((e) => e.vc.credentialSubject),
                )}
              </article>
              {Object.entries(
                import.meta.glob("./artifacts/*", {
                  eager: true,
                  query: "?raw",
                  import: "default",
                }),
              ).map(([k, v]) => (
                <a
                  key={k}
                  download={k.split("/").pop()}
                  href={
                    "data:text/plain;charset=utf-8," +
                    encodeURIComponent(String(v))
                  }
                >
                  {k.split("/").pop()}
                </a>
              ))}
              {download("services.json", services)}
              {download("events.json", catalogue)}
            </>
          )}
          {tab === 6 && (
            <>
              <h2>Automation dashboard</h2>
              <div className="cards">
                {Object.entries(metrics).map(([k, v]) => (
                  <article className="panel" key={k}>
                    {k}
                    <h2>{v}</h2>
                  </article>
                ))}
              </div>
              <p>
                Share of executed transactions without a human decision. Manual
                effort assumption{" "}
                <input
                  aria-label="Minutes"
                  type="number"
                  min="0"
                  value={minutes}
                  onChange={(e) => estimate(+e.target.value)}
                />{" "}
                minutes each. Manual total {minutes * executed} min · Estimated
                avoided effort {minutes * automatic} min.
              </p>
            </>
          )}
          {tab === 7 && (
            <>
              <h2>Transaction history</h2>
              {download("history.json", x.log)}
              {activity()}
            </>
          )}
        </main>
      )}
      <footer>
        The customer defines the objectives and boundaries. The digital
        ecosystem takes care of the execution.
        <br />
        Illustrative rules only · Simulated services and trust · No eIDAS or
        EUDI compliance claim
        <br />
        <a href="https://github.com/jgmikael/proactive-digital-services">
          Source and documentation ↗
        </a>
      </footer>
    </>
  );
}
get("demo2")
  .catch(() => null)
  .then((s) =>
    createRoot(document.getElementById("root")!).render(
      <App seed={s ?? start()} />,
    ),
  );
