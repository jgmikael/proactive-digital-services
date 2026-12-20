# Technical architecture

Each execution mode owns a single synthetic session. The React interface creates a copy of the current state per command, runs a transition and saves it in IndexedDB. Fastify serialises the same model into one SQLite row after each successful command. Private test keys stay out of HTTP responses. The UI never calls the local API.

```mermaid
sequenceDiagram
 participant HR as Employer register
 participant B as Broker
 participant A as Agent
 participant W as Wallet
 participant P as Policy
 participant S as Provider
 HR->>B: EmploymentEstablished with revision
 B->>A: Filter by topic, subject and mandate
 A->>P: Validate signed authority and read rights
 A->>W: Request eligibility evidence
 W->>HR: Request current employment
 HR-->>W: Signed fact
 A->>A: Evaluate rules and order catalogue dependencies
 loop Applicable services
 A->>P: Check scope, category, fee and action
 opt Decision required
 A->>A: Suspend for principal decision
 end
 A->>P: Recheck current authority
 W->>S: Present required evidence
 S-->>W: Issue signed receipt
 S-->>B: OutcomeIssued
 end
```

## Boundaries and contracts

- The catalogue owns actor, field, event and service definitions. Each field names an issuer, semantic class and topic. Service entries reference those fields and previous outcomes. The generator emits static examples.
- The broker constructs CloudEvents and filters replays. The engine is a cooperative state machine. Advancing one transition at a time enables pausing, inspection and deterministic failure injection.
- The wallet owns signing, verification and the deterministic policy function. The process owns the current mandate, receipts, pending decision, activity history and simulated deadlines.
- The local worker advances every 350 ms by HTTP. It calls a provider-specific route for submission. That route reads prepared evidence from the session and requires the current triggering event ID. Providers share one process and database for this experiment.

[OpenAPI snapshot](openapi.json) · [AsyncAPI channels](../artifacts/asyncapi.json)

## API exercise

Start the local server. POST JSON to /v1/reset with {"scene":1,"profile":1}, then /v1/review with {}. Poll GET /v1/state until pending equals Home. POST /v1/approval with {"id":"Home","event":"<current event ID>","approve":true}. A stale decision returns 409. GET /v1/presentations lists shared claims, evidence references and dependency IDs. GET /v1/events includes resulting events. POST /v1/clock with {"days":30} for the next review.

Simulated register writes are limited by scenario and primitive type. Use /v1/fault to inject faults. The HTTP API is single-user. A production design would require authentication, optimistic concurrency, atomic outbox writes, purpose-limited storage, independent issuer keys and explicit retention limits.
