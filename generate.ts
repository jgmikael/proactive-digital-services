import { writeFileSync } from "node:fs";
import { catalogue, fields, initial, ns, services } from "./core/catalogue.ts";
import { start, publish, step } from "./core/engine.ts";
function write(name: string, data: any) {
  writeFileSync(
    "artifacts/" + name,
    typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n",
  );
}
const classes: Record<string, string> = {
  Person: "Individual who can hold a personal wallet",
  LegalEntity: "Registered organisation with a distinct identity",
  EconomicOperator: "Organisation participating in a tender",
  Address: "Registered place of residence",
  Location: "Jurisdiction or physical place",
  Employment: "Relationship between employee and employer",
  WorkAssignment: "Time bounded work at a destination",
  Membership: "Role held within an organisation",
  RepresentationRule: "Condition for acting for another party",
  Mandate: "Authority granted by a principal to an agent",
  BusinessEvent: "Notification that a recorded state changed",
  DigitalService: "Discoverable transaction offered by a provider",
  ServiceRequirement: "Evidence or condition required by a service",
  ServiceOutcome: "Recorded result of a transaction",
};
const props =
  "hasEventType hasAffectedEntity hasAffectedProperty hasPreviousState hasResultingState hasEventSource hasEffectiveDate hasRecordingTime hasRelatedCredential hasCausalEvent".split(
    " ",
  );
const prefix =
  "@prefix p: <" +
  ns +
  "> .\n@prefix owl: <http://www.w3.org/2002/07/owl#> .\n@prefix skos: <http://www.w3.org/2004/02/skos/core#> .\n@prefix sh: <http://www.w3.org/ns/shacl#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .\n";
const terms = Object.entries({
  ...classes,
  ...Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v[3]])),
});
write(
  "terms.ttl",
  prefix +
    terms
      .map(
        ([k, d]) =>
          "p:term" +
          k +
          ' a skos:Concept ; skos:prefLabel "' +
          k +
          '"@en ; skos:definition "' +
          d +
          '"@en .',
      )
      .join("\n"),
);
write(
  "vocabulary.ttl",
  prefix +
    [
      ...Object.keys(classes).map((k) => "p:" + k + " a owl:Class ."),
      ...catalogue.map(
        (e) =>
          "p:" + e.type + " a owl:Class ; rdfs:subClassOf p:BusinessEvent .",
      ),
      ...props.map(
        (k) =>
          "p:" +
          k +
          " a owl:AnnotationProperty ; rdfs:domain p:BusinessEvent .",
      ),
      ...Object.entries(fields).map(
        ([k, f]) =>
          "p:" + k + " a owl:DatatypeProperty ; rdfs:domain p:" + f[2] + " .",
      ),
      "p:requires a owl:ObjectProperty ; rdfs:domain p:DigitalService ; rdfs:range p:ServiceRequirement .",
      ...services.map(
        (s) =>
          "p:" +
          s.outcome +
          " a owl:Class ; rdfs:subClassOf p:ServiceOutcome .",
      ),
    ].join("\n"),
);
const facts = Object.assign({}, ...initial);
write(
  "profiles.ttl",
  prefix +
    Object.keys(fields)
      .map(
        (k) =>
          "p:" +
          k +
          "Shape a sh:NodeShape ; sh:targetSubjectsOf p:" +
          k +
          " ; sh:property [ sh:path p:" +
          k +
          " ; sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:" +
          { number: "integer", string: "string", boolean: "boolean" }[
            typeof facts[k] as "string" | "number" | "boolean"
          ] +
          " ] .",
      )
      .join("\n") +
    "\np:Grant a sh:NodeShape ; sh:targetSubjectsOf p:principal ; sh:property [ sh:path p:agent ; sh:minCount 1 ] .\np:Outcome a sh:NodeShape ; sh:targetSubjectsOf p:result ; sh:property [ sh:path p:reference ; sh:minCount 1 ] .",
);
write("context.jsonld", {
  "@context": { "@vocab": ns, id: "@id", type: "@type" },
});
write(
  "rules.json",
  services.map(({ id, when, depends, approval, fee }) => ({
    id,
    when,
    depends,
    approval,
    fee,
  })),
);
write("asyncapi.json", {
  asyncapi: "3.0.0",
  info: { title: "Service events", version: "1.0.0" },
  channels: Object.fromEntries(
    catalogue.map((e) => [
      e.type,
      {
        address: e.type,
        messages: {
          change: {
            payload: {
              type: "object",
              properties: { data: e.schema, type: { const: e.type } },
            },
          },
        },
      },
    ]),
  ),
});
const x = start();
publish(x);
while (x.phase) step(x);
write("event.json", x.events[0].event);
write("presentation.json", x.log.find((l) => l.kind === "Presentation").data);
x.wallet.forEach((e, i) => write(i + "-" + e.vc.type[1] + ".jsonld", e.vc));
