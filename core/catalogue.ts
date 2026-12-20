export const ns =
  "https://jgmikael.github.io/proactive-digital-services/vocab#";
export const scenarios = [
  "Cross-border employment",
  "Change of residence",
  "Procurement readiness",
];
export const profiles = ["Single", "Family", "International"];
export const levels = [
  "Manual",
  "Assisted",
  "Prepared",
  "Supervised",
  "Delegated",
  "Autonomous",
];
export const actors = [
  "Employer HR",
  "Population Register",
  "Business Register",
  "Tax Administration",
  "Social Security Institution",
  "Insurance Company",
  "Certification Body",
  "Procurement Platform",
  "Wallet",
  "Clock",
];
export const fields: Record<string, [number, string, string, string]> = {
  employed: [
    0,
    "EmploymentEstablished",
    "Employment",
    "Active Finnish employment",
  ],
  country: [
    0,
    "WorkAssignmentEstablished",
    "WorkAssignment",
    "Country where the employee performs work",
  ],
  days: [
    0,
    "WorkAssignmentPeriodChanged",
    "WorkAssignment",
    "Duration of the assignment in days",
  ],
  residence: [
    1,
    "ResidenceChanged",
    "Location",
    "Employee country of residence",
  ],
  address: [1, "ResidenceChanged", "Address", "New registered home address"],
  children: [
    1,
    "ResidenceChanged",
    "Person",
    "School-age children in the household",
  ],
  abroad: [1, "ResidenceChanged", "Location", "Move across a national border"],
  registered: [
    2,
    "LegalEntityRegistered",
    "LegalEntity",
    "Company is registered",
  ],
  board: [2, "BoardMembershipChanged", "Membership", "Current board revision"],
  rights: [
    2,
    "RepresentationRightChanged",
    "RepresentationRule",
    "Right to represent the organisation",
  ],
  tax: [
    3,
    "TaxComplianceStatusChanged",
    "EconomicOperator",
    "Tax compliance confirmed",
  ],
  contributions: [
    4,
    "ContributionStatusChanged",
    "EconomicOperator",
    "Social contributions current",
  ],
  covered: [
    5,
    "InsuranceCoverageChanged",
    "EconomicOperator",
    "Adequate insurance coverage",
  ],
  certificate: [
    6,
    "CertificateExpiring",
    "EconomicOperator",
    "Day through which quality certification is valid",
  ],
  clear: [
    2,
    "EligibilityChanged",
    "EconomicOperator",
    "Exclusion check passed, details withheld",
  ],
  tender: [
    7,
    "ProcurementOpportunityPublished",
    "DigitalService",
    "Open tender reference",
  ],
};
export const initial: Record<string, any>[] = [
  { employed: true, country: "NO", days: 90, residence: "SE" },
  { address: "Birch Lane 4, Turku", children: false, abroad: false },
  {
    registered: true,
    board: 1,
    rights: true,
    tax: true,
    contributions: true,
    covered: true,
    certificate: 40,
    clear: true,
    tender: "Nordic transit 01",
  },
];
export const triggers = [
  "EmploymentEstablished",
  "ResidenceChanged",
  "ProcurementOpportunityPublished",
];
export const topics = [
  ...new Set([
    ...Object.values(fields).map((f) => f[1]),
    "EmploymentTerminated",
    "CertificateRevoked",
    "MandateRevoked",
    "DeadlineReached",
    "OutcomeIssued",
    "Correction",
    "Review",
  ]),
];
export const events = topics.map((type) => {
  const keys = Object.keys(fields).filter(
    (k) =>
      fields[k][1] === type ||
      (type === "CertificateRevoked" && k === "certificate") ||
      (type === "EmploymentTerminated" && k === "employed"),
  );
  return {
    type,
    definition: type.replace(/([a-z])([A-Z])/g, "$1 $2"),
    publisher:
      actors[fields[keys[0]]?.[0] ?? (type === "DeadlineReached" ? 9 : 8)],
    properties: keys.map((k) => ns + k),
    credentials: keys.map((k) => fields[k][2]),
    subscription: "Active mandate and topic grant",
    schema: {
      type: "object",
      required: ["revision"],
      properties: { revision: { type: "integer" } },
    },
  };
});
export type Rule = Record<string, string | boolean | number>;
function service(
  scene: number,
  id: string,
  name: string,
  provider: string,
  inputs: string,
  when: Rule = {},
  depends: string[] = [],
  approval = false,
  fee = 0,
  privateSector = false,
) {
  const required = inputs.split(" ").map((key) => ({
    key,
    meaning: ns + key,
    issuer: actors[fields[key][0]],
    credential: fields[key][2],
  }));
  return {
    scene,
    id,
    name,
    provider,
    required,
    when,
    depends,
    approval,
    fee,
    privateSector,
    purpose: scenarios[scene],
    description: name + " through " + provider,
    processing: "One simulation step",
    action: "submit",
    outcome: id + "Receipt",
    endpoint: "/v1/services/" + id,
    events: topics.filter(
      (t) =>
        Object.keys(initial[scene]).some((k) => fields[k][1] === t) ||
        [
          "Review",
          "DeadlineReached",
          "Correction",
          "EmploymentTerminated",
          "CertificateRevoked",
        ].includes(t),
    ),
    inputSchema: { type: "object", required: inputs.split(" ") },
    outputSchema: {
      type: "object",
      required: ["credentialSubject", "issuer", "type"],
    },
  };
}
const active = { employed: true, country: "!=FI" };
export const services = [
  service(
    0,
    "A1",
    "Apply for PD A1",
    actors[4],
    "employed country days residence",
    active,
  ),
  service(
    0,
    "Posting",
    "Notify posted worker",
    "Labour authority",
    "country days employed",
    active,
    ["A1"],
  ),
  service(
    0,
    "Payroll",
    "Check payroll tax",
    actors[3],
    "country residence employed",
    { employed: true },
  ),
  service(
    0,
    "Travel",
    "Confirm workplace cover",
    actors[5],
    "country employed",
    { employed: true },
    [],
    false,
    0,
    true,
  ),
  service(0, "Close", "Close employment obligations", actors[4], "employed", {
    employed: false,
  }),
  service(
    1,
    "Municipal",
    "Update municipal services",
    "City office",
    "address abroad",
  ),
  service(1, "Tax", "Update tax domicile", actors[3], "address abroad", {}, [
    "Municipal",
  ]),
  service(
    1,
    "Power",
    "Transfer electricity agreement",
    "Aurora Energy",
    "address abroad",
    { abroad: false },
    [],
    false,
    0,
    true,
  ),
  service(
    1,
    "School",
    "Arrange school transfer",
    "Education office",
    "children address",
    { children: true },
    ["Municipal"],
  ),
  service(
    1,
    "Move",
    "Review international coverage",
    actors[4],
    "address abroad",
    { abroad: true },
  ),
  service(
    1,
    "Mail",
    "Forward mail",
    "Nord Post",
    "address",
    {},
    [],
    false,
    0,
    true,
  ),
  service(
    1,
    "Home",
    "Accept revised annual premium",
    actors[5],
    "address",
    {},
    [],
    true,
    132,
    true,
  ),
  service(
    2,
    "Authority",
    "Verify signing authority",
    actors[2],
    "registered board rights",
    { registered: true, rights: true },
  ),
  service(
    2,
    "Renew",
    "Request certificate renewal",
    actors[6],
    "certificate",
    { certificate: "due" },
    [],
    false,
    50,
    true,
  ),
  service(
    2,
    "Ready",
    "Prepare eligibility dossier",
    actors[7],
    "registered rights tax contributions covered certificate clear",
    {
      registered: true,
      rights: true,
      tax: true,
      contributions: true,
      covered: true,
      certificate: "valid",
      clear: true,
    },
    ["Authority"],
  ),
  service(
    2,
    "Bid",
    "Submit tender",
    actors[7],
    "tender",
    { tender: "present" },
    ["Ready"],
    true,
  ),
];
export type Service = (typeof services)[number];
export const catalogue = events.map((e) => ({
  ...e,
  services: services.filter((s) => s.events.includes(e.type)).map((s) => s.id),
  related: ["OutcomeIssued", "Correction"].filter((t) => t !== e.type),
}));
export const pick = (o: any, keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, o[k]]));
export function eligible(s: Service, f: any, day: number) {
  return Object.entries(s.when).every(([k, v]) =>
    v === "due"
      ? f[k] > day && f[k] <= day + 14
      : v === "valid"
        ? f[k] > day
        : v === "present"
          ? !!f[k]
          : v === "!=FI"
            ? f[k] && f[k] !== "FI"
            : f[k] === v,
  );
}
export function order(list: Service[]) {
  const out: Service[] = [];
  while (list.length) {
    const next = list.find((s) =>
      s.depends.every((d) => out.some((p) => p.id === d)),
    );
    if (!next) break;
    out.push(next);
    list = list.filter((s) => s !== next);
  }
  return out;
}
