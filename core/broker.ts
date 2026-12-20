import { catalogue } from "./catalogue.ts";
import type { State } from "./engine.ts";
import { date, identity, uid } from "./wallet.ts";
export function envelope(x: State, type: string, revision: number) {
  const def = catalogue.find((c) => c.type === type);
  if (!def) throw Error("Unknown event type");
  const previous = x.events.at(-1)?.event;
  return {
    specversion: "1.0",
    type,
    id: uid(),
    source: identity(def.publisher),
    subject: x.m.principal,
    time: date(x.day),
    correlationid:
      type === "Correction" ? (previous?.correlationid ?? uid()) : uid(),
    causationid: previous?.id,
    data: { revision },
  };
}
export type Notification = ReturnType<typeof envelope>;
export function classify(x: State, event: Notification) {
  const def = catalogue.find((c) => c.type === event.type);
  if (
    !def ||
    event.source !== identity(def.publisher) ||
    event.specversion !== "1.0" ||
    !event.id ||
    event.subject !== x.m.principal ||
    !Number.isSafeInteger(event.data.revision)
  )
    throw Error("Invalid event");
  if (event.data.revision < x.revision) return "Ignored an older revision.";
  if (
    x.events.some(
      (r) => r.event.source === event.source && r.event.id === event.id,
    )
  )
    return "Duplicate ignored.";
  if (event.data.revision !== x.revision + 1) throw Error("Sequence gap");
  return "";
}
