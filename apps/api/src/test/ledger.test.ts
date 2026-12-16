import { randomUUID } from "node:crypto";
import { describe, it, expect } from "vitest";
import { createApp } from "../app";
import { agent, originHeader, signUp } from "./helpers";

const app = createApp();
const path = "/api/ledger";
const url = path + "/entries";
const input = {
  amount: 35000,
  kind: "out",
  category: "Makan",
  note: "Makan siang",
  date: "2026-12-15",
};
describe("Catat Duit", () => {
  it("requires a session, trusted origin and valid positive Rupiah amount", async () => {
    const c = agent(app);
    await c.get(path).expect(401);
    await c.post(url).set(originHeader).send(input).expect(401);
    await signUp(c);
    await c.post(url).send(input).expect(403);
    for (const bad of [
      { amount: 0 },
      { amount: 12.5 },
      { amount: -100 },
      { userId: "other" },
      { kind: "in" },
      { date: "2026-02-30" },
      { category: "Nonexistent" },
    ]) {
      await c
        .post(url)
        .set(originHeader)
        .send({ ...input, id: randomUUID(), ...bad })
        .expect(422);
    }
  });
  it("supports retry, edit and delete without allowing changes to another user's records", async () => {
    const c = agent(app),
      other = agent(app);
    await signUp(c);
    await signUp(other);
    const id = randomUUID();
    for (let i = 0; i < 2; i++)
      await c
        .post(url)
        .set(originHeader)
        .send({ ...input, id })
        .expect(201);
    const result = await c.get(path).expect(200);
    expect(result.body.records).toHaveLength(1);
    expect(result.body.records[0]).toMatchObject({ ...input, id });
    const entry = url + "/" + id;
    await other.patch(entry).set(originHeader).send(input).expect(404);
    await other.delete(entry).set(originHeader).expect(404);
    await c
      .patch(entry)
      .set(originHeader)
      .send({ ...input, amount: 12345678901 })
      .expect(200);
    expect((await c.get(path)).body.records[0].amount).toBe(12345678901);
    await c.delete(entry).set(originHeader).expect(204);
    expect((await c.get(path)).body.records).toEqual([]);
  });
  it("keeps custom categories, financial limits and entries private", async () => {
    const c = agent(app),
      other = agent(app);
    await signUp(c);
    await signUp(other);
    const custom = {
      name: "Kopi",
      icon: "coffee",
      color: "yellow",
      kind: "out",
    };
    await c
      .post(path + "/categories")
      .set(originHeader)
      .send(custom)
      .expect(201);
    await c
      .post(path + "/categories")
      .set(originHeader)
      .send({ ...custom, name: "kopi" })
      .expect(409);
    const budget = { amount: 5000000, daily: false };
    await c
      .post(path + "/budget")
      .set(originHeader)
      .send(budget)
      .expect(200);
    const entry = { ...input, category: "Kopi", id: randomUUID() };
    await c.post(url).set(originHeader).send(entry).expect(201);
    await other
      .post(url)
      .set(originHeader)
      .send({ ...entry, id: randomUUID() })
      .expect(422);
    expect((await c.get(path)).body).toMatchObject({
      custom: [custom],
      budget,
      records: [entry],
    });
    expect((await other.get(path)).body).toEqual({
      custom: [],
      budget: { amount: 0, daily: false },
      records: [],
    });
  });
});
