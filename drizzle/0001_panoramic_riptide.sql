CREATE TABLE "chores" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "shopping_items" ADD COLUMN "suggested_price" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "shopping_items" ADD COLUMN "paid_price" numeric(10, 2);--> statement-breakpoint
INSERT INTO "chores" ("id", "label", "sort_order") VALUES
	('comprar_comida', 'Ir a comprar comida', 1),
	('ir_tienda', 'Ir a la tienda', 2),
	('lavar_platos', 'Lavar los platos', 3),
	('traer_compras', 'Ayudar a traer las compras', 4),
	('limpiar_casa', 'Limpiar la casa', 5)
ON CONFLICT ("id") DO NOTHING;
