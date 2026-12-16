import { bigint, boolean, pgTable, text } from "drizzle-orm/pg-core";
import { user } from "./user";

export const budgets = pgTable("budgets", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  amount: bigint("amount", { mode: "number" }).notNull(),
  daily: boolean("daily").notNull(),
});
