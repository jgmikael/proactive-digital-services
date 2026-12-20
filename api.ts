import Fastify from "fastify";
import swagger from "@fastify/swagger";
import { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import {
  advance,
  decide,
  edit,
  faults,
  publish,
  start,
  step,
  type State,
} from "./core/engine.ts";
import { catalogue, fields, services, topics } from "./core/catalogue.ts";
import { actions } from "./core/wallet.ts";
import { pathToFileURL } from "node:url";
export async function server(path = "lab.db") {
  const app = Fastify({ ajv: { customOptions: { coerceTypes: false } } });
  await app.register(swagger, {
    openapi: { info: { title: "Digital services lab", version: "1.0.0" } },
  });
  const db = new DatabaseSync(path);
  db.exec(
    "CREATE TABLE IF NOT EXISTS process(id INTEGER PRIMARY KEY,state TEXT)",
  );
  const saved = db.prepare("SELECT state FROM process WHERE id=1").get();
  let x: State = saved ? JSON.parse(String(saved.state)) : start();
  function view() {
    const { keys, ...publicState } = x;
    return publicState;
  }
  function save() {
    db.prepare("INSERT OR REPLACE INTO process VALUES (1,?)").run(
      JSON.stringify(x),
    );
    return view();
  }
  app.get("/openapi.json", () => app.swagger());
  app.get("/v1/state", view);
  app.get("/v1/services", () => services);
  app.get("/v1/topics", () => catalogue);
  app.get("/v1/presentations", () =>
    x.log.filter((l) => l.kind === "Presentation"),
  );
  for (const name of ["wallet", "events", "log", "facts", "m", "plan"] as const)
    app.get("/v1/" + name, () => x[name]);
  function post(url: string, schema: z.ZodType, apply: (b: any) => void) {
    const { $schema, ...body } = z.toJSONSchema(schema, { target: "draft-7" });
    app.post("/v1/" + url, { schema: { body } }, (req, reply) => {
      const b = schema.safeParse(req.body);
      if (!b.success) return reply.code(400).send({ error: b.error.message });
      try {
        apply(b.data);
        return save();
      } catch (e) {
        return reply.code(409).send({ error: String(e) });
      }
    });
  }
  post(
    "reset",
    z.object({
      scene: z.int().min(0).max(2),
      profile: z.int().min(0).max(2).optional(),
    }),
    (b) => (x = start(b.scene, b.profile)),
  );
  post(
    "register",
    z.object({
      field: z.enum(Object.keys(fields)),
      value: z.union([
        z.boolean(),
        z.string().min(1).max(80),
        z.int().nonnegative().max(3650),
      ]),
    }),
    ({ field, value }) => {
      if (
        !Object.hasOwn(x.facts, field) ||
        typeof x.facts[field] !== typeof value ||
        (field === "days" && !value)
      )
        throw Error("Invalid register value");
      publish(
        x,
        field === "employed" && !value
          ? "EmploymentTerminated"
          : fields[field][1],
        { [field]: value },
      );
    },
  );
  post(
    "mandate",
    z
      .object({
        revoked: z.boolean(),
        approval: z.boolean(),
        actions: z.array(z.enum(actions)),
        subscriptions: z.array(z.enum(topics)),
        limit: z.number().nonnegative(),
        scope: z.array(z.string()),
        until: z.int().positive().max(3650),
      })
      .partial(),
    (b) => edit(x, { ...x.m, ...b }),
  );
  post(
    "approval",
    z.object({ id: z.string(), event: z.string(), approve: z.boolean() }),
    (b) => {
      if (
        !x.pending ||
        x.pending !== b.id ||
        x.events.at(-1)?.event.id !== b.event
      )
        throw Error("Stale decision");
      decide(x, b.approve);
    },
  );
  post("clock", z.object({ days: z.int().positive().max(3650) }), (b) =>
    advance(x, b.days),
  );
  post("fault", z.object({ name: z.enum(faults) }), (b) => (x.fault = b.name));
  post("review", z.object({}), () => publish(x, "Review"));
  post("step", z.object({}), () => step(x, true));
  for (const s of services)
    post("services/" + s.id, z.object({ event: z.string() }), (b) => {
      if (
        x.phase !== "submit" ||
        x.queue[0] !== s.id ||
        x.events.at(-1)?.event.id !== b.event
      )
        throw Error("No matching prepared transaction");
      step(x);
    });
  app.post("/v1/explain", async (_, reply) => {
    const { LLM_URL, LLM_KEY, LLM_MODEL } = process.env;
    if (!LLM_URL || !LLM_MODEL)
      return { mode: "deterministic", text: x.log.at(-1)?.text };
    const res = await fetch(LLM_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + (LLM_KEY ?? ""),
      },
      body: JSON.stringify({
        model: LLM_MODEL,
        messages: [
          {
            role: "user",
            content:
              "Explain this simulated activity in simple language. " +
              x.log.at(-1)?.text,
          },
        ],
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok)
      return reply.code(502).send({ error: "Explanation unavailable" });
    return {
      mode: "AI-assisted",
      text: ((await res.json()) as any).choices[0].message.content,
    };
  });
  app.addHook("onClose", async () => {
    db.close();
  });
  return { app, state: () => x };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const { app, state } = await server();
  await app.listen({ port: 3000, host: process.env.HOST ?? "127.0.0.1" });
  const base = "http://127.0.0.1:3000";
  console.log(base);
  let busy = false;
  setInterval(async () => {
    const x = state();
    if (busy || !x.phase || x.pending) return;
    busy = true;
    try {
      const submit = x.phase === "submit";
      await fetch(
        base + "/v1/" + (submit ? "services/" + x.queue[0] : "step"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            submit ? { event: x.events.at(-1).event.id } : {},
          ),
        },
      );
    } catch (error) {
      console.error("Simulation worker request failed", error);
    } finally {
      busy = false;
    }
  }, 350);
}
