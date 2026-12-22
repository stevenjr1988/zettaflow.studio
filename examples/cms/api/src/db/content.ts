import { publishedPage, type Revision, revision } from "@cms-example/model";
import { languages } from "@cms-example/model/languages";
import { and, eq } from "drizzle-orm";
import { connectDatabase } from "./index";
import { pages, translations as t } from "./schema";

let connection: ReturnType<typeof connectDatabase> | undefined;
const database = () => {
  connection ??= connectDatabase();
  return connection;
};
export const list = async () => {
  return revision
    .array()
    .parse(await database().select().from(t).orderBy(t.title));
};
export const publishedLinks = (locale: string) => {
  return database()
    .select({ title: t.title, slug: t.slug })
    .from(t)
    .where(and(eq(t.locale, locale), eq(t.status, "published")))
    .orderBy(t.title);
};
export const lookup = async (locale: string, slug: string) => {
  const db = database();
  const live = eq(t.status, "published");
  const [record] = await db
    .select()
    .from(t)
    .where(and(live, eq(t.locale, locale), eq(t.slug, slug)));
  if (!record) {
    const matches = await db
      .select({ pageId: t.pageId, locale: t.locale })
      .from(t)
      .where(and(live, eq(t.slug, slug)));
    const source = matches.find((m) => {
      return languages.byId(m.locale);
    });
    if (source) {
      const [translated] = await db
        .select({ slug: t.slug })
        .from(t)
        .where(and(live, eq(t.locale, locale), eq(t.pageId, source.pageId)));
      if (!translated) {
        return { code: "TRANSLATION_MISSING" as const };
      }
    }
    return { code: "PAGE_NOT_FOUND" as const };
  }
  const links = await db
    .select({ locale: t.locale, slug: t.slug })
    .from(t)
    .where(and(live, eq(t.pageId, record.pageId)));
  return publishedPage.parse({
    ...record,
    alternates: links.filter((l) => {
      return languages.byId(l.locale);
    }),
  });
};
export const save = async (input: Revision) => {
  const { pageId, locale, status, ...fields } = input;
  const publish = status === "published";
  await database().transaction(async (tx) => {
    await tx.insert(pages).values({ id: pageId }).onConflictDoNothing();
    const value = {
      ...fields,
      updatedAt: new Date(),
      publishedAt: publish ? new Date() : null,
    };
    await tx
      .insert(t)
      .values({ pageId, locale, status, ...value })
      .onConflictDoUpdate({
        target: [t.pageId, t.locale, t.status],
        set: value,
      });
    if (publish) {
      await tx
        .delete(t)
        .where(
          and(
            eq(t.pageId, pageId),
            eq(t.locale, locale),
            eq(t.status, "draft"),
          ),
        );
    }
  });
};
export const publishedGroups = async () => {
  const rows = await database()
    .select({ id: t.pageId, locale: t.locale, slug: t.slug })
    .from(t)
    .where(eq(t.status, "published"))
    .orderBy(t.pageId, t.locale);
  const groups = new Map<string, { locale: string; slug: string }[]>();
  for (const { id, locale, slug } of rows) {
    if (!languages.byId(locale)) {
      continue;
    }
    const group = groups.get(id) ?? [];
    group.push({ locale, slug });
    groups.set(id, group);
  }
  return [...groups.values()];
};
