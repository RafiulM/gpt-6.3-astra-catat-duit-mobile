import { and, eq, desc, getTableColumns } from "drizzle-orm";
import {
  builtins,
  type EntryInput,
  type Category,
  type Budget,
} from "@starter/shared/validators/ledger";
import { db } from "../db";
import { entries, categories, budgets } from "../db/schema";
import { HttpError } from "../lib/http-error";

const { id, kind, amount, category, note, date, createdAt } =
  getTableColumns(entries);
const fields = { id, kind, amount, category, note, date, createdAt };

export async function readLedger(userId: string) {
  const [records, custom, [budget]] = await Promise.all([
    db
      .select(fields)
      .from(entries)
      .where(eq(entries.userId, userId))
      .orderBy(desc(date), desc(createdAt), desc(id)),
    db
      .select({
        name: categories.name,
        kind: categories.kind,
        icon: categories.icon,
        color: categories.color,
      })
      .from(categories)
      .where(eq(categories.userId, userId))
      .orderBy(categories.name),
    db
      .select({ daily: budgets.daily, amount: budgets.amount })
      .from(budgets)
      .where(eq(budgets.userId, userId)),
  ]);
  return { records, custom, budget: budget ?? { amount: 0, daily: false } };
}

function owned(userId: string, entryId: string) {
  return and(eq(entries.userId, userId), eq(entries.id, entryId));
}

async function validateCategory(userId: string, input: EntryInput) {
  if (builtins[input.kind].includes(input.category)) return;
  const [found] = await db
    .select({ name: categories.name })
    .from(categories)
    .where(
      and(
        eq(categories.userId, userId),
        eq(categories.kind, input.kind),
        eq(categories.name, input.category),
      ),
    );
  if (!found)
    throw new HttpError(422, "CATEGORY", "Pilih kategori yang tersedia.");
}

export async function addEntry(userId: string, input: EntryInput) {
  await validateCategory(userId, input);
  const [row] = await db
    .insert(entries)
    .values({ ...input, userId })
    .onConflictDoNothing()
    .returning(fields);
  if (row) return row;
  const [existing] = await db
    .select(fields)
    .from(entries)
    .where(owned(userId, input.id));
  if (
    existing &&
    existing.amount === input.amount &&
    existing.category === input.category &&
    existing.kind === input.kind &&
    existing.note === input.note &&
    existing.date === input.date
  )
    return existing;
  throw new HttpError(
    409,
    "CONFLICT",
    "Transaksi ini sudah berubah. Muat ulang catatan.",
  );
}

export async function editEntry(userId: string, input: EntryInput) {
  await validateCategory(userId, input);
  const { id, ...changes } = input;
  const [row] = await db
    .update(entries)
    .set(changes)
    .where(owned(userId, id))
    .returning(fields);
  if (!row) throw new HttpError(404, "NOT_FOUND", "Transaksi tidak ditemukan.");
  return row;
}

export async function removeEntry(userId: string, id: string) {
  const [row] = await db
    .delete(entries)
    .where(owned(userId, id))
    .returning({ id: entries.id });
  if (!row) throw new HttpError(404, "NOT_FOUND", "Transaksi tidak ditemukan.");
}

export async function addCategory(userId: string, input: Category) {
  const [row] = await db
    .insert(categories)
    .values({ ...input, userId, key: input.name.toLowerCase() })
    .onConflictDoNothing()
    .returning({ name: categories.name });
  if (!row)
    throw new HttpError(409, "DUPLICATE", "Nama kategori sudah digunakan.");
  return input;
}

export async function saveBudget(userId: string, input: Budget) {
  await db
    .insert(budgets)
    .values({ ...input, userId })
    .onConflictDoUpdate({ target: budgets.userId, set: input });
  return input;
}
