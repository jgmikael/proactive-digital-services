# A possible Azure deployment

No resources have been provisioned. Estimate costs, select a region and review data protection before starting an experiment.

| Local component | Possible Azure service | Operational design |
|---|---|---|
| Notifications | [Event Grid](https://learn.microsoft.com/en-us/azure/event-grid/) | Deliver CloudEvents with opaque subject references |
| Work queue | [Service Bus](https://learn.microsoft.com/en-us/azure/service-bus-messaging/) | Group by mandate, deduplicate deliveries, retain failed messages |
| Adapters | Azure Functions | Authenticate publishers and retrieve evidence only when needed |
| Execution state | [Durable Functions](https://learn.microsoft.com/en-us/azure/azure-functions/durable/what-is-durable-task) | Use durable timers and external approval events, keep secrets out of recorded history |
| REST services | API Management | Enforce service identities, schemas and request limits |
| Test issuer keys | Key Vault | Segregate issuers and rotate keys under managed identities |
| State and history | Azure SQL or PostgreSQL | Commit receipts and outbox records atomically |
| Operational metrics | Azure Monitor | Track retries, blocked decisions and latency without claim contents |
| Optional explanations | Azure AI model endpoint | Restrict model input to minimised activity summaries |

Begin with one event topic and one provider. Confirm identity isolation, revocation latency and recovery after a failed provider call. Establish budgets before increasing traffic. The wallet should remain under the holder's control.
