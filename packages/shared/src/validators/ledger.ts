import { z } from "zod";

export const builtins = {
  out: ["Makan", "Transport", "Belanja", "Tagihan", "Hiburan", "Lainnya"],
  in: ["Gaji", "Freelance", "Bonus", "Lainnya"],
};
export const icons = [
  "coffee",
  "health",
  "education",
  "pet",
  "plane",
  "home",
  "fitness",
  "game",
  "bus",
  "shirt",
] as const;
export const colors = [
  "mint",
  "yellow",
  "blue",
  "pink",
  "violet",
  "lime",
] as const;
export const entryId = z.uuid();
const kind = z.enum(["out", "in"]);
const category = z.string().trim().min(1).max(24);
const amount = z.int().nonnegative().max(999999999999);
export const categorySchema = z.strictObject({
  name: category.refine(
    (value) =>
      ![...builtins.in, ...builtins.out].some(
        (label) => label.toLowerCase() === value.toLowerCase(),
      ),
  ),
  kind,
  icon: z.enum(icons),
  color: z.enum(colors),
});
export const entrySchema = z.strictObject({
  category,
  kind,
  amount: amount.positive(),
  date: z.iso.date(),
  note: z.string().trim().max(100),
});
export const createEntrySchema = entrySchema.extend({ id: entryId });
export const budgetSchema = z.strictObject({ amount, daily: z.boolean() });
export type EntryInput = z.infer<typeof createEntrySchema>;
export type Category = z.infer<typeof categorySchema>;
export type Budget = z.infer<typeof budgetSchema>;
