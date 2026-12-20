import { ed25519 } from "@noble/curves/ed25519.js";
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js";
import { ns, scenarios, services, topics, type Service } from "./catalogue.ts";
export const date = (day: number) =>
  new Date(Date.UTC(2026, 0, 1 + day)).toISOString();
export const uid = () => "urn:uuid:" + crypto.randomUUID();
export const key = () => bytesToHex(ed25519.utils.randomSecretKey());
export const identity = (name: string) =>
  "urn:demo:" + encodeURIComponent(name);
export const actions = ["read", "prepare", "present", "submit"];
export function mandate(scene: number) {
  return {
    principal: identity(scene === 1 ? "Aino Demo" : "Northstar Oy"),
    agent: identity("Sisu"),
    purpose: scenarios[scene],
    scope: services.filter((s) => s.scene === scene).map((s) => s.id),
    categories: ["Public", "Private"],
    actions,
    prohibited: ["delegate"],
    subscriptions: topics,
    limit: 500,
    approval: false,
    from: 0,
    until: 730,
    countries: ["FI", "SE", "NO", "DK", "IS"],
    delegate: false,
    revoked: false,
  };
}
export type Mandate = ReturnType<typeof mandate>;
const encode = (v: any) => new TextEncoder().encode(JSON.stringify(v));
export function issue(
  secret: string,
  issuer: string,
  subject: string,
  type: string,
  claims: any,
  day: number,
  end = day + 365,
) {
  const vc = {
    "@context": ["https://www.w3.org/ns/credentials/v2", { "@vocab": ns }],
    id: uid(),
    type: ["VerifiableCredential", type],
    issuer: identity(issuer),
    validFrom: date(day),
    validUntil: date(end),
    credentialSubject: { id: subject, ...claims },
  };
  return {
    vc,
    signature: bytesToHex(ed25519.sign(encode(vc), hexToBytes(secret))),
    publicKey: bytesToHex(ed25519.getPublicKey(hexToBytes(secret))),
    status: "Active",
    presentations: [] as string[],
  };
}
export type Entry = ReturnType<typeof issue>;
export function verify(
  e: Entry,
  day: number,
  issuer: string,
  publicKey: string,
) {
  try {
    return (
      e.status === "Active" &&
      e.vc.issuer === identity(issuer) &&
      e.vc.validFrom <= date(day) &&
      e.vc.validUntil > date(day) &&
      ed25519.verify(
        hexToBytes(e.signature),
        encode(e.vc),
        hexToBytes(publicKey),
      )
    );
  } catch {
    return false;
  }
}
export function permit(
  m: Mandate,
  scene: number,
  day: number,
  country: string,
  action: string,
  s?: Service,
) {
  const expected = mandate(scene);
  return (
    !m.revoked &&
    m.principal === expected.principal &&
    m.agent === expected.agent &&
    m.purpose === expected.purpose &&
    m.from <= day &&
    day < m.until &&
    m.countries.includes(country) &&
    m.actions.includes(action) &&
    !m.prohibited.includes(action) &&
    (!s ||
      (m.scope.includes(s.id) &&
        m.categories.includes(s.privateSector ? "Private" : "Public") &&
        s.fee <= m.limit))
  );
}
