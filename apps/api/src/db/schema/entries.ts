import {
  bigint,
  date,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./user";

export const entries = pgTable(
  "entries",
  {
    id: uuid("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["out", "in"] }).notNull(),
    amount: bigint("amount", { mode: "number" }).notNull(),
    category: text("category").notNull(),
    note: text("note").notNull(),
    date: date("date").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("entries_user_date_idx").on(
      table.userId,
      table.date.desc(),
      table.createdAt.desc(),
    ),
  ],
);
