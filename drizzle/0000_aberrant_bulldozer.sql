CREATE TABLE "auth_rate_limits" (
	"ip_hash" text PRIMARY KEY NOT NULL,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chore_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"member_id" text NOT NULL,
	"chore_type" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shopping_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"quantity" text,
	"added_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"is_bought" boolean DEFAULT false NOT NULL,
	"bought_by" text,
	"bought_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "chore_logs_created_at_idx" ON "chore_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "chore_logs_member_chore_idx" ON "chore_logs" USING btree ("member_id","chore_type","created_at");--> statement-breakpoint
CREATE INDEX "shopping_items_bought_created_idx" ON "shopping_items" USING btree ("is_bought","created_at");