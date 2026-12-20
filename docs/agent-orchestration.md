# How the agent plans

An employment event activates the agent. Its mandate permits reading current employment and assignment facts. Service discovery selects entries with matching scenario, trigger and eligible circumstances. In this example a non-Finnish work country and active employment activate PD A1 and posting. The payroll check uses country and residence. Only posting needs the PD A1 receipt. These are illustrative policy choices. They do not determine actual social security jurisdiction.

Rules are conjunctions over typed facts. The engine handles equality, foreign country, presence, certificate validity and the 14-day renewal window. The dependency resolver repeatedly selects a service with satisfied predecessors. Unresolvable dependencies are excluded. There is no recursive retry. See the [rule export](../artifacts/rules.json).

Before presentation the agent identifies evidence by semantic field, issuer and current value, then checks signature and status. Missing claims are requested from the simulated issuer. Changing duration invalidates the A1 result. The subsequent posting references a new A1 receipt. Unrelated payroll facts are unchanged.

Manual mode gates each transition on customer action. Assisted mode stops at recommendations. Prepared mode waits before presenting and identifies drafts awaiting dependencies. Supervised mode pauses for each approval. Delegated mode handles incoming changes. Autonomous mode also schedules reviews. All modes respect scope restrictions, hard spending caps and compulsory approvals.

## Optional language model

For a compatible chat completions service set LLM_URL to the complete endpoint and LLM_MODEL to its model identifier in the server process. LLM_KEY is optional for local providers. POST /v1/explain requests a plain-language explanation of the latest synthetic activity. Without configuration the endpoint returns the deterministic text. The adapter has no execution tools. The public demo contains no model client. External providers may charge for use and receive the activity sentence. This integration is optional and has not been tested with a commercial model.
