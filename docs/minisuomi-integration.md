# MiniSuomi integration proposal

This is a proposed pilot boundary. No access to a MiniSuomi installation, API or credentials is assumed.

## First experiment

Keep the synthetic employer, employee and simulated posting provider. Replace the HR change publisher with a MiniSuomi sandbox adapter. Agree on synthetic subject identifiers and a test issuer registry before exchanging any data. Use a single country pair and have the participating authority review the illustrative rule set.

| Replace | Adapter responsibility | Pilot check |
|---|---|---|
| HR and population records | Map register revisions to CloudEvents, bind a pseudonymous subject and retrieve facts separately | Replaying an extension produces one replacement application |
| Wallet | Request issuance with OpenID4VCI, return presentations through OpenID4VP and resolve status | Wrong issuer, expired and withdrawn evidence are rejected |
| Representation service | Resolve current principal, scope, restrictions and revocation | Withdraw authority while the process awaits approval |
| Catalogue | Map the approved schema and stable attribute IRIs to service evidence requirements | Same evidence satisfies two providers |
| Provider | Accept idempotent submissions and return a receipt, status and correlation ID | Timeouts preserve the original transaction identity |
| Audit and support | Record minimised decisions and expose correction requests | Operators can trace a correction without exporting a wallet |

Start in observation mode. Record proposed actions and compare them to an expert's expected results. Next enable synthetic submissions under mandatory approval. Enable bounded delegation only after conformance tests for event ordering, evidence verification, revocation and human rejection. Retain the local adapters for repeatable regression testing and rollback.
