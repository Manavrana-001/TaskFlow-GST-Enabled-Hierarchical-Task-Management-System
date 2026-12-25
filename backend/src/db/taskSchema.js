import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  text,
  index,
} from "drizzle-orm/pg-core";

import { companies, users } from "./schema.js";

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),

    title: varchar("title", { length: 255 }).notNull(),

    description: text("description"),

    assignedTo: uuid("assigned_to").notNull().references(() => users.id),

    createdBy: uuid("created_by").notNull().references(() => users.id),

    priority: varchar("priority", { length: 20 }).notNull().default("MEDIUM"),

    status: varchar("status", { length: 30 }).notNull().default("TODO"),

    dueDate: timestamp("due_date").notNull(),

    createdAt: timestamp("created_at").defaultNow(),

    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("tasks_company_idx").on(table.companyId),
    index("tasks_assigned_to_idx").on(table.assignedTo),
    index("tasks_created_by_idx").on(table.createdBy),
  ]
);
