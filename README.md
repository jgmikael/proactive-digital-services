# Proactive, continuously operating digital services

[Open the interactive demonstration](https://jgmikael.github.io/proactive-digital-services/) · [White paper](docs/white-paper.md) · [Architecture](docs/architecture.md) · [Standalone download](https://github.com/jgmikael/proactive-digital-services/releases/latest)

**Finland** · [Employment, unemployment and return to work](https://jgmikael.github.io/proactive-digital-services/finland/) · [Suomeksi](https://jgmikael.github.io/proactive-digital-services/finland/?lang=fi) · [Workshop guide](docs/finland.md)

The Finnish case runs in a separate in-memory browser session. Open `/finland/` during development. The production build adds a second standalone file at `dist/finland/index.html`. The existing development API serves the original three scenarios.

A Finnish employer sends a Swedish resident to Norway. How many times should someone have to tell different authorities about the same assignment? This experiment registers it once, lets an authorised agent collect evidence, and shows what changes when the assignment lasts longer.

**The customer defines the objectives and boundaries. The digital ecosystem takes care of the execution.**

![Interactive simulation showing the ecosystem and live activity](docs/flow-desktop.png)

## Try a workshop in five minutes

1. **Business** — Register employment. Open the wallet and inspect the PD A1 receipt. Extend the assignment by 30 days. Compare the renewed posting evidence with unchanged payroll and insurance receipts in History.
2. **Citizen** — Select the family profile. Register a move. Decide whether to accept the €132 annual insurance premium. Reset with a single or international household and compare the plan.
3. **Procurement** — Publish an opportunity and approve or reject submission. Advance 30 days to see a renewal request. Change tax compliance and inspect the readiness checklist.
4. Turn off submission rights or revoke the mandate. Try a new change. Inspect Events for the notification and History for the policy decision.
5. Switch between manual, assisted, prepared, supervised, delegated and autonomous operation. Manual mode requires Step for each action. Only level 5 initiates timed reviews when the simulated clock advances.

Choose a new scenario or Reset for a fresh synthetic identity and history. Explore the architecture resumes the current browser session. Keep to one tab. Test exceptions with a fresh transaction, then clear the fault and choose Review now. Corrections restore the initial scenario facts.

![Landing page](docs/desktop.png)

## Run locally

Use Node.js 24 and npm. No cloud account, wallet, model or subscription is required.

```sh
git clone https://github.com/jgmikael/proactive-digital-services.git
cd proactive-digital-services
npm ci
npm run dev
# In another terminal, for the separate development API
npm run api
```

Open the URL Vite prints. The browser runs its own engine. The API runs an independent copy with SQLite persistence, available at http://127.0.0.1:3000/openapi.json. Alternatively run `docker compose up` for the API. Example HTTP session in a separate terminal:

```sh
curl -H 'Content-Type: application/json' -d '{"scene":0}' http://127.0.0.1:3000/v1/reset
curl -H 'Content-Type: application/json' -d '{"field":"days","value":120}' http://127.0.0.1:3000/v1/register
# Allow the worker several seconds to process the event
curl http://127.0.0.1:3000/v1/log
curl http://127.0.0.1:3000/v1/wallet
```

## Verify and extend

```sh
npm run check
npm test
npm run build
npx playwright install --with-deps chromium
npm run e2e
DEMO_URL=https://jgmikael.github.io/proactive-digital-services/ npm run e2e
```

Browser tests use Python 3 to serve the production build locally. Set SCREENSHOTS=1 to refresh documentation images. The build in dist/index.html is self-contained. Run npm run generate after editing the catalogue to refresh the downloadable examples, rules and profiles. Fresh identifiers are expected. See [Contributing](CONTRIBUTING.md) for publication.

## How it works

```mermaid
flowchart LR
 Register -->|CloudEvent| Broker --> Agent
 Agent --> Mandate --> Rules
 Rules --> Catalogue --> Planner
 Planner -->|request evidence| Wallet
 Wallet -->|presentation| Provider
 Customer -->|decision when needed| Planner
 Provider -->|receipt| Wallet
 Provider -->|outcome| Broker
```

React and Vite present a TypeScript state machine. IndexedDB stores the browser session. Fastify and SQLite provide the local alternative. The simulation includes real Ed25519 signing, service discovery, policy checks, event processing, evidence matching and persisted state. The example registers, underlying facts, identity assurance, trust lists, selective disclosure and public and private transactions are synthetic.

**Boundaries** — This is an educational single-principal sandbox with illustrative legal rules. Time advances by user command. No background processing continues in a closed browser. Test keys live alongside synthetic state. Never provide real personal information. No eIDAS, EUDI, standards conformance or legal eligibility claim is made. English is complete. Finnish and Swedish cover the introduction and primary navigation.

## Design notes

- [Event architecture](docs/event-architecture.md) and [agent orchestration](docs/agent-orchestration.md)
- [Semantic interoperability](docs/semantic-interoperability.md) and [downloadable examples](artifacts)
- [Trust and governance](docs/trust-and-governance.md) and [security](SECURITY.md)
- [Azure mapping](docs/azure-implementation.md), [MiniSuomi proposal](docs/minisuomi-integration.md) and [roadmap](docs/roadmap.md)

MIT for original work. See [third-party notices](docs/notices.md).
