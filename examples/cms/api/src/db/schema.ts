import {
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
export const pages = pgTable("pages", {
  id: uuid().primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
export const publication = pgEnum("publication", ["draft", "published"]);
export const translations = pgTable(
  "page_translations",
  {
    pageId: uuid("page_id")
      .notNull()
      .references(
        () => {
          return pages.id;
        },
        { onDelete: "cascade" },
      ),
    locale: text().notNull(),
    status: publication().notNull(),
    slug: text().notNull(),
    title: text().notNull(),
    content: text().notNull(),
    seoTitle: text("seo_title").notNull(),
    seoDescription: text("seo_description").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (t) => {
    return [
      primaryKey({ columns: [t.pageId, t.locale, t.status] }),
      uniqueIndex("locale_slug_status").on(t.locale, t.slug, t.status),
    ];
  },
);
