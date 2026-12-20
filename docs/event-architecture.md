# Event architecture

One new register revision creates one CloudEvents 1.0 structured JSON envelope. The source and event ID identify the occurrence. The subject identifies the synthetic principal. The data contains only a revision. The isolated audit log can show before and after values. Do not copy that log into routing infrastructure.

A subscription grants a named agent access to a topic for a particular principal. The engine also checks mandate validity, geography and read rights. Unauthorized notifications remain observable to the simulation operator. They cannot trigger an agent transaction.

A correction retains the correlation ID of the previous process. An outcome references the originating event through causationid. Results are nested under the process and can unlock work already waiting for evidence. They never recursively publish a fresh review.

## Recovery

Replays are classified by source and ID, and stale revisions are ignored. A new register revision supersedes a pending plan and cancels its approval. A completed transaction is reused when its evidence values, dependency identifiers and valid receipt still match. Three failed delivery or provider attempts leave a failed record in history. Recover by clearing the fault and issuing a review. Rejected decisions require a new review. API restarts resume the saved phase.

To replace the broker with Event Grid, Service Bus or Kafka, partition by principal, persist a source-specific high-water mark and inbox, and retain a transaction key across consumer restarts. Add a dead-letter destination and retry backoff. The current single-process implementation assumes a single ordered source revision stream, with immediate step-based retries.

[CloudEvents](https://github.com/cloudevents/spec/blob/main/cloudevents/spec.md) · [AsyncAPI](https://www.asyncapi.com/) · [OpenAPI](https://www.openapis.org/)
