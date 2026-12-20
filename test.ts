import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { Parser, Store } from "n3";
import Validator from "rdf-validate-shacl";
import jsonld from "jsonld";
import {
  advance,
  decide,
  edit,
  publish,
  replay,
  start,
  step,
  type State,
} from "./core/engine.ts";
import { catalogue, ns, services } from "./core/catalogue.ts";
import { verify } from "./core/wallet.ts";
import { server } from "./api.ts";
function drain(x: State) {
  let n = 0;
  while (x.phase && !x.pending) {
    assert.ok(n++ < 100);
    step(x, true);
  }
  return x;
}
function scenario(i = 0, p = 0) {
  const x = start(i, p);
  publish(x);
  return drain(x);
}
test("CloudEvent, minimal facts and routing", () => {
  const x = start();
  assert.throws(() => publish(x, "unknown"));
  edit(x, { ...x.m, subscriptions: [] });
  publish(x);
  drain(x);
  assert.equal(x.events[0].status, "Denied");
  assert.deepEqual(x.events[0].event.data, { revision: 1 });
  assert.equal(x.events[0].event.specversion, "1.0");
  assert.ok(catalogue.length >= 14);
});
test("dependency ordering, evidence reuse, duplicate and selective renewal", () => {
  const x = scenario();
  assert.deepEqual(Object.keys(x.receipts), [
    "A1",
    "Posting",
    "Payroll",
    "Travel",
  ]);
  const prev = { ...x.receipts };
  const n = x.wallet.length;
  replay(x);
  publish(x, "Review");
  drain(x);
  replay(x, true);
  assert.equal(n, x.wallet.length);
  publish(x, "WorkAssignmentPeriodChanged", { days: 120 });
  drain(x);
  assert.notEqual(x.receipts.A1.id, prev.A1.id);
  assert.equal(x.receipts.Payroll.id, prev.Payroll.id);
  assert.ok(x.log.some((l) => l.kind === "Reuse"));
  publish(x, "EmploymentTerminated", { employed: false });
  drain(x);
  assert.deepEqual(Object.keys(x.receipts), ["Close"]);
});
test("test signatures, tampering, expiry and status", () => {
  const e = scenario().wallet[1];
  assert.ok(verify(e, 0, "Employer HR", e.publicKey));
  assert.ok(!verify(e, 400, "Employer HR", e.publicKey));
  e.vc.credentialSubject.employed = false;
  assert.ok(!verify(e, 0, "Employer HR", e.publicKey));
  e.vc.credentialSubject.employed = true;
  e.status = "Revoked";
  assert.ok(!verify(e, 0, "Employer HR", e.publicKey));
});
test("profile-specific discovery and premium decision", () => {
  const x = scenario(1, 1);
  assert.ok(x.receipts.School);
  assert.equal(x.pending, "Home");
  decide(x, false);
  drain(x);
  assert.ok(!x.receipts.Home);
  const y = scenario(1, 2);
  assert.ok(y.receipts.Move);
  assert.ok(!y.receipts.Power);
  decide(y, true);
  drain(y);
  assert.ok(y.receipts.Home);
  assert.ok(!scenario(1).receipts.School);
});
test("revocation cancels approval", () => {
  const x = scenario(2);
  assert.equal(x.pending, "Bid");
  edit(x, { ...x.m, revoked: true });
  decide(x, true);
  drain(x);
  assert.equal(x.events.at(-1).status, "Denied");
  assert.ok(!x.receipts.Bid);
});
test("procurement monitoring, expiry, compliance and correction", () => {
  const x = scenario(2);
  decide(x, true);
  drain(x);
  assert.ok(x.receipts.Bid);
  advance(x);
  drain(x);
  assert.ok(x.receipts.Renew);
  publish(x, "TaxComplianceStatusChanged", { tax: false });
  drain(x);
  assert.ok(!x.receipts.Ready);
  publish(x, "Correction", { tax: true });
  drain(x);
  assert.equal(x.pending, "Bid");
  advance(x);
  drain(x);
  assert.ok(!x.receipts.Ready);
});
test("retry limits and recovery", () => {
  for (const fault of ["Unavailable provider", "Delivery failure"]) {
    const x = start();
    x.fault = fault;
    publish(x);
    drain(x);
    assert.equal(x.events[0].status, "Failed");
    x.fault = "None";
    publish(x, "Review");
    drain(x);
    assert.ok(x.receipts.Posting);
  }
});
test("no permission escalation across six levels", () => {
  for (let level = 0; level < 6; level++) {
    const x = start();
    x.level = level;
    edit(x, { ...x.m, actions: ["read", "prepare"] });
    publish(x);
    drain(x);
    assert.equal(Object.keys(x.receipts).length, 0);
  }
});
test("HTTP API state, approval checks, private key exclusion", async () => {
  const { app } = await server(":memory:");
  const post = (url: string, payload: any) =>
    app.inject({ method: "POST", url: "/v1/" + url, payload });
  assert.equal(
    (await post("register", { field: "days", value: 100 })).statusCode,
    200,
  );
  assert.equal((await post("services/A1", { event: "wrong" })).statusCode, 409);
  assert.equal((await post("step", {})).json().keys, undefined);
  assert.ok((await app.inject("/openapi.json")).json().paths["/v1/register"]);
  await app.close();
});
test("Turtle syntax, JSON-LD expansion, SHACL data and negative control", async () => {
  const read = (k: string) => readFileSync("artifacts/" + k, "utf8");
  const parse = (s: string) => new Store(new Parser().parse(s));
  const validator = new Validator(parse(read("profiles.ttl")));
  const context = JSON.parse(readFileSync("docs/v2.json", "utf8"));
  for (const file of readdirSync("artifacts")) {
    if (file.endsWith(".ttl")) assert.ok(parse(read(file)).size);
    if (file.endsWith(".jsonld")) {
      const doc = JSON.parse(read(file));
      const options: any = {
        format: "application/n-quads",
        documentLoader: async (url: string) => ({
          documentUrl: url,
          document: context,
        }),
      };
      const graph = await jsonld.toRDF(doc, options);
      if (file === "context.jsonld") continue;
      assert.ok(String(graph).includes(ns));
      assert.ok(
        (await validator.validate(parse(String(graph)))).conforms,
        file,
      );
    }
  }
  assert.equal(
    (await validator.validate(parse("<urn:x> <" + ns + 'days> "bad" .')))
      .conforms,
    false,
  );
  assert.ok(
    services.every((s) => s.required.every((a) => a.meaning === ns + a.key)),
  );
});
test("stale events and denied service scopes produce no side effects", () => {
  const x = scenario();
  publish(x, "Review");
  drain(x);
  replay(x, true);
  assert.equal(x.log.at(-1).text, "Ignored an older revision.");
  const y = start();
  edit(y, { ...y.m, scope: ["Travel"] });
  publish(y);
  drain(y);
  assert.deepEqual(Object.keys(y.receipts), ["Travel"]);
});
test("untrusted mandate edits and revoked results", () => {
  const x = start();
  x.m.limit = 5000;
  publish(x);
  drain(x);
  assert.equal(x.events[0].status, "Denied");
  const y = scenario();
  const id = y.receipts.A1.id;
  y.wallet.find((e) => e.vc.id === id)!.status = "Revoked";
  publish(y, "Review");
  drain(y);
  assert.notEqual(y.receipts.A1.id, id);
});
test("provider rejection, missing evidence and conflicting registers", () => {
  for (const fault of [
    "Missing evidence",
    "Conflicting records",
    "Rejected application",
    "Incorrect register",
  ]) {
    const x = start();
    x.fault = fault;
    publish(x);
    drain(x);
    assert.equal(x.events[0].status, "Attention");
    assert.equal(Object.keys(x.receipts).length, 0);
  }
});
test("supervision, financial caps and expiration", () => {
  const x = start();
  x.level = 3;
  publish(x);
  drain(x);
  assert.equal(x.pending, "A1");
  const y = start(1);
  edit(y, { ...y.m, limit: 10 });
  publish(y);
  drain(y);
  assert.ok(y.blocked.includes("Home"));
  advance(y, 800);
  drain(y);
  assert.equal(y.events.at(-1).status, "Denied");
});
test("persistent HTTP worker state survives API restart and guards provider execution", async () => {
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const path = mkdtempSync(tmpdir() + "/digital-lab-") + "/test.db";
  let { app } = await server(path);
  try {
    const send = async (url: string, body: any) =>
      (
        await app.inject({ method: "POST", url: "/v1/" + url, payload: body })
      ).json();
    let x = await send("register", { field: "days", value: 100 });
    for (let n = 0; n < 20 && x.phase !== "submit"; n++)
      x = await send("step", {});
    assert.equal(x.phase, "submit");
    const event = x.events[0].event.id;
    await app.close();
    app = (await server(path)).app;
    const receipt = await send("services/A1", { event });
    assert.ok(receipt.receipts.A1);
    assert.ok((await send("services/A1", { event })).error);
  } finally {
    await app.close();
  }
});
