# Employment, unemployment and return to work

[English](https://jgmikael.github.io/proactive-digital-services/finland/) · [Suomi](https://jgmikael.github.io/proactive-digital-services/finland/?lang=fi)

This synthetic exercise explores goals raised in Finnish employment service workshops during 2026. Jobseekers want to know what happens next, who needs information and why they have to supply it again. The 2035 customer service vision motivates this experiment. Wallets, agents, example dates, information access and routing rules are design proposals. No authority has endorsed the simulation or determined anyone’s eligibility.

## Five minutes for decision makers

1. **First minute.** Choose Resignation and an unemployment fund. Run to next decision. Pause on the employer's record. Notice how preparation precedes any filing. The demonstration clock advances to 1 February.
2. **Second minute.** Confirm the combined request. Run to next decision. The fund receives an application while employment services need clarification. A receipt proves submission only.
3. **Third minute.** In Journey choose Evidence Presented. Open the source comparison. Two fields leave the wallet. The employer name stays behind in this exchange. Change Perspective to see what the payer received. Return to Citizen.
4. **Fourth minute.** Supply clarification and simulate the specialist's assessment, then issue the statement and record the payer's decision. Compare their issuers in Wallet. Inspect Agents and replay the messages.
5. **Last minute.** Preview full-time work under What if. Return to Situation without applying it. Try a late final salary and compare it with a new February payment. Ask which follow-up should need a person.

## Fifteen minutes for developers

- **0–3 minutes.** Compare Fixed term with Resignation. Follow the same case ID through registration, application receipt and review. Roles represent customer, employer, employment services, education services and payer. The specialist represents human review. Register lookups are conventional data sources.
- **3–6 minutes.** Before Check evidence, select Missing mapping and restore it. Inspect the CloudEvents-style envelope in Service step, including the version, source, effective date and predecessor. The message data and referenced evidence are displayed separately. Replay reads recorded exchanges. The header always describes the current case.
- **6–9 minutes.** Compare the recipient's fields with the customer's source comparison. Open Wallet and inspect the statement. Follow the link from issuance to presentation. Compare the statement with the separate decision. Switch payer after reset.
- **9–12 minutes.** Compare late pay, missing period and incorrect report in separate runs. Read the timeline and correct the erroneous entry. Inspect the retained earlier credential and its replacement. Check that the original application has not been resubmitted.
- **12–15 minutes.** Preview studies, apply the change and withdraw the mandate. Try assisted intake after reset. Discuss which steps would require an authority's own access rights, support channels or professional judgement in a real pilot.

## Design and boundaries

| Problem | Prototype behaviour | Validation still needed |
|---|---|---|
| Fragmented initiation | One confirmation covers two requests with separate recipients | Formal declarations and authentication |
| Repeated reporting | Reuse signed evidence and compare fields | Source permissions and actual disclosure protocols |
| Missing context | Ask for clarification within the same case | Accessible channels and caseworker practice |
| Late income | Separate earning period, payment, recording, reporting, publication, receipt and processing | Register semantics, timeliness and reconciliation |
| Unclear status | Situation, Journey and recipient-specific message lists | Operational access policy |
| Uncertain choices | What-if uses a copied case | Authoritative guidance and impact calculations |

The exercise uses in-memory deterministic transitions in [model.js](../finland/model.js) and an independent interface in [view.js](../finland/view.js). Each action copies the case, checks the delegation flag, verifies referenced evidence and appends ordered exchanges. A case contains a personal wallet and a trace of provider actions. The role selector is a teaching device, with no server-side isolation. Revocation freezes this exercise, including simulated provider controls. It does not purport to cancel an authority's independent duties.

The [wallet](../core/wallet.ts) uses per-session Ed25519 test keys for JSON payloads. Transferred field selections are simulated. No live OpenID presentation, production trust list, agent-to-agent network, background monitoring, external model or government integration is used. Reload clears this case. Other scenarios keep their original storage.

[Experimental ontology and shapes](../artifacts/finland.ttl) use the repository vocabulary namespace via the wallet JSON-LD context. They are local definitions, with no asserted EBWV equivalence. Tests expand example credentials with the local V2 context and validate them against SHACL. The on-screen check compares field names and values. The missing-mapping control simulates a failure. Some sources and credential types are catalogue placeholders. No health records are shared. English and Finnish cover core controls and descriptions. Technical identifiers remain visible.

The Impact panel counts the current trace. The manual re-entry comparison assumes typing each linked field again. The 55 and 75 minute figures are indicative workshop references for navigation and registration. They cannot establish realised savings.

## MiniSuomi experiment

Start with synthetic employer, municipal employment and payer adapters. Catalogue their authorised events and evidence, then separately test identity, purpose restrictions, revocation during review, source corrections and signed receipt delivery. Replace fictional conditions with reviewed, versioned rules only after the organisations agree on responsibilities. Measure repeat inputs, waiting time, error correction and access to a specialist alongside completion rates.

Use npm ci, npm run check, npm test, npm run build and npm run e2e from the repository root. Install Playwright Chromium before browser tests. The Pages archive includes both HTML files and the semantic downloads.
