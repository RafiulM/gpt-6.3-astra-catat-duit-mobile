import { Router } from "express";
import {
  budgetSchema,
  categorySchema,
  entrySchema,
  createEntrySchema,
  entryId,
} from "@starter/shared/validators/ledger";
import { getAuth, requireAuth } from "../middleware/auth";
import { jsonBody } from "../middleware/body";
import { requireTrustedOrigin } from "../middleware/origin";
import {
  addCategory,
  addEntry,
  editEntry,
  readLedger,
  removeEntry,
  saveBudget,
} from "../services/ledger.service";

export const ledgerRouter = Router();
ledgerRouter.use(requireAuth, requireTrustedOrigin);
ledgerRouter.get("/", async (req, res) => {
  res.json(await readLedger(getAuth(req).user.id));
});
ledgerRouter.post("/entries", jsonBody, async (req, res) => {
  const data = await addEntry(
    getAuth(req).user.id,
    createEntrySchema.parse(req.body),
  );
  res
    .status(201)
    .location("/api/ledger/entries/" + data.id)
    .json({ data });
});
ledgerRouter.patch("/entries/:id", jsonBody, async (req, res) => {
  const data = await editEntry(getAuth(req).user.id, {
    ...entrySchema.parse(req.body),
    id: entryId.parse(req.params.id),
  });
  res.json({ data });
});
ledgerRouter.delete("/entries/:id", async (req, res) => {
  await removeEntry(getAuth(req).user.id, entryId.parse(req.params.id));
  res.status(204).end();
});
ledgerRouter.post("/categories", jsonBody, async (req, res) => {
  const data = await addCategory(
    getAuth(req).user.id,
    categorySchema.parse(req.body),
  );
  res.status(201).location("/api/ledger").json({ data });
});
ledgerRouter.post("/budget", jsonBody, async (req, res) => {
  res.json({
    data: await saveBudget(getAuth(req).user.id, budgetSchema.parse(req.body)),
  });
});
