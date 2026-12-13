import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const chores = pgTable("chores", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const choreLogs = pgTable(
  "chore_logs",
  {
    id: serial("id").primaryKey(),
    memberId: text("member_id").notNull(),
    choreType: text("chore_type").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("chore_logs_created_at_idx").on(table.createdAt),
    index("chore_logs_member_chore_idx").on(
      table.memberId,
      table.choreType,
      table.createdAt
    ),
  ]
);

export const shoppingItems = pgTable(
  "shopping_items",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    quantity: text("quantity"),
    suggestedPrice: numeric("suggested_price", { precision: 10, scale: 2 }),
    paidPrice: numeric("paid_price", { precision: 10, scale: 2 }),
    addedBy: text("added_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    isBought: boolean("is_bought").default(false).notNull(),
    boughtBy: text("bought_by"),
    boughtAt: timestamp("bought_at", { withTimezone: true }),
  },
  (table) => [
    index("shopping_items_bought_created_idx").on(
      table.isBought,
      table.createdAt
    ),
  ]
);

export const authRateLimits = pgTable("auth_rate_limits", {
  ipHash: text("ip_hash").primaryKey(),
  failedAttempts: integer("failed_attempts").default(0).notNull(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const familyEvents = pgTable(
  "family_events",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    eventDate: text("event_date").notNull(), // YYYY-MM-DD (America/La_Paz)
    eventTime: text("event_time").notNull(), // HH:MM (24h, America/La_Paz)
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("family_events_date_time_idx").on(table.eventDate, table.eventTime),
  ]
);

export type ChoreRow = typeof chores.$inferSelect;
export type ChoreLogRow = typeof choreLogs.$inferSelect;
export type ShoppingItemRow = typeof shoppingItems.$inferSelect;
export type FamilyEventRow = typeof familyEvents.$inferSelect;
