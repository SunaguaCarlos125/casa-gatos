CREATE TABLE "family_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"event_date" text NOT NULL,
	"event_time" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "family_events_date_time_idx" ON "family_events" USING btree ("event_date","event_time");