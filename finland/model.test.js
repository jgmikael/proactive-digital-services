import { test } from "node:test";
import assert from "node:assert/strict";
import { act, fresh, profiles, latest, changes } from "./model.js";
function until(s, state) {
  for (let n = 0; n < 16 && s.state !== state; n++) s = act(s, s.state);
  assert.equal(s.state, state);
  return s;
}
profiles.forEach((p, i) =>
  test(p, () => {
    const f = act(fresh(i, i % 2 ? 8 : 3), "start");
    assert.equal(f.state, "future");
    assert.equal(latest(f, "JobseekerRegistrationAttestation"), undefined);
    const a = until(f, "assess");
    assert.ok(latest(a, "BenefitApplicationReceipt"));
    assert.equal(latest(a, "UnemploymentBenefitDecision"), undefined);
    const b = until(a, "monitor");
    assert.equal(b.id, a.id);
    assert.equal(
      b.log.some((x) => x.event === "ClarificationRequested"),
      i >= 2 && i <= 6,
    );
    assert.equal(
      b.log.find((x) => x.event === "StatementPresented").to,
      b.payer,
    );
    assert.ok(latest(b, "UnemploymentBenefitDecision"));
    assert.equal(
      act(act(b, "revoke"), "income", 2).log.length,
      b.log.length + 1,
    );
  }),
);
test("late reports and correction history", () => {
  const s = until(fresh(), "monitor");
  const copy = JSON.stringify(s);
  const variants = [0, 1, 2, 3].map((i) => act(s, "income", i));
  assert.deepEqual(
    variants.map((x) => x.state),
    ["monitor", "reply", "correct", "reply"],
  );
  const c = act(variants[2], "correct");
  assert.equal(
    c.entries[latest(c, "IncomeAttestation").id].supersedes,
    latest(variants[2], "IncomeAttestation").id,
  );
  assert.equal(JSON.stringify(s), copy);
});
test("all changes preserve previous evidence", () => {
  const s = until(fresh(), "monitor");
  changes.forEach((_, i) => {
    const c = act(s, "change", i);
    const b = until(c, [6, 8].includes(i) ? "closed" : "monitor");
    assert.deepEqual(b.wallet.slice(0, s.wallet.length), s.wallet);
  });
});
test("mapping and integrity", () => {
  const s = until(fresh(), "assess");
  assert.equal(act(s, "mismatch").state, "map");
  s.wallet[0].credentialSubject.end = "changed";
  assert.throws(() => act(s, "assess"), /verification/);
});
import { readFileSync } from "node:fs";
import { Parser, Store } from "n3";
import Validator from "rdf-validate-shacl";
import jsonld from "jsonld";
test("Finnish wallet data conforms to local profiles, missing assessment fails", async () => {
  const parse = (x) => new Store(new Parser().parse(x));
  const validator = new Validator(
    parse(readFileSync("artifacts/finland.ttl", "utf8")),
  );
  const document = JSON.parse(readFileSync("docs/v2.json", "utf8"));
  const check = async (c) =>
    (
      await validator.validate(
        parse(
          await jsonld.toRDF(c, {
            format: "application/n-quads",
            documentLoader: async (url) => ({ documentUrl: url, document }),
          }),
        ),
      )
    ).conforms;
  const s = until(fresh(), "monitor");
  for (const v of s.wallet) assert.ok(await check(v), v.type[1]);
  const x = latest(s, "LabourPolicyStatement");
  delete x.credentialSubject.assessment;
  assert.equal(await check(x), false);
});
