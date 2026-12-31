CREATE TABLE "cms_archives" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_type" varchar(60) NOT NULL,
	"entity_id" uuid,
	"entity_key" varchar(180) NOT NULL,
	"label" varchar(200) NOT NULL,
	"action" varchar(40) NOT NULL,
	"snapshot" jsonb NOT NULL,
	"archived_by_id" uuid,
	"archived_by_name" varchar(160),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cms_media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"filename" varchar(255) NOT NULL,
	"mime_type" varchar(120) NOT NULL,
	"size_bytes" integer NOT NULL,
	"category" varchar(60) DEFAULT 'general' NOT NULL,
	"alt_text" varchar(255) DEFAULT '' NOT NULL,
	"data" "bytea" NOT NULL,
	"uploaded_by_id" uuid,
	"uploaded_by_name" varchar(160),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cms_pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(160) NOT NULL,
	"slug" varchar(160) NOT NULL,
	"url" varchar(255) NOT NULL,
	"description" varchar(300) DEFAULT '' NOT NULL,
	"is_system" boolean DEFAULT false NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hero_slides" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"country" varchar(100) NOT NULL,
	"city" varchar(100) NOT NULL,
	"image_url" varchar(500) NOT NULL,
	"alt_text" varchar(255) DEFAULT '' NOT NULL,
	"route_path" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "navigation_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"location" varchar(40) DEFAULT 'header' NOT NULL,
	"parent_id" uuid,
	"page_id" uuid,
	"label" varchar(120) NOT NULL,
	"url" varchar(500) NOT NULL,
	"menu_type" varchar(30) DEFAULT 'link' NOT NULL,
	"image_url" varchar(500),
	"city" varchar(120),
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"open_in_new_tab" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_sections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page_key" varchar(80) NOT NULL,
	"section_key" varchar(120) NOT NULL,
	"title" varchar(160) NOT NULL,
	"description" varchar(300) DEFAULT '' NOT NULL,
	"content" jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" varchar(160),
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" varchar(80) NOT NULL,
	"value" jsonb NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" varchar(160),
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "navigation_items" ADD CONSTRAINT "navigation_items_parent_id_navigation_items_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."navigation_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "navigation_items" ADD CONSTRAINT "navigation_items_page_id_cms_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."cms_pages"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cms_archives_entity_created_idx" ON "cms_archives" USING btree ("entity_type","created_at");--> statement-breakpoint
CREATE INDEX "cms_archives_entity_id_idx" ON "cms_archives" USING btree ("entity_id");--> statement-breakpoint
CREATE INDEX "cms_media_category_idx" ON "cms_media" USING btree ("category");--> statement-breakpoint
CREATE UNIQUE INDEX "cms_pages_slug_unique" ON "cms_pages" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "cms_pages_url_unique" ON "cms_pages" USING btree ("url");--> statement-breakpoint
CREATE INDEX "hero_slides_sort_order_idx" ON "hero_slides" USING btree ("sort_order");--> statement-breakpoint
CREATE INDEX "navigation_items_location_order_idx" ON "navigation_items" USING btree ("location","sort_order");--> statement-breakpoint
CREATE INDEX "navigation_items_parent_id_idx" ON "navigation_items" USING btree ("parent_id");--> statement-breakpoint
CREATE UNIQUE INDEX "site_sections_page_section_unique" ON "site_sections" USING btree ("page_key","section_key");--> statement-breakpoint
CREATE INDEX "site_sections_page_order_idx" ON "site_sections" USING btree ("page_key","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "site_settings_key_unique" ON "site_settings" USING btree ("key");