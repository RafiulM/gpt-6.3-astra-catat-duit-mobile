import { pgTable, primaryKey, text } from "drizzle-orm/pg-core";
import { user } from "./user";

export const categories = pgTable(
  "categories",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    key: text("key").notNull(),
    kind: text("kind", { enum: ["out", "in"] }).notNull(),
    icon: text("icon").notNull(),
    color: text("color").notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.key] })],
);
