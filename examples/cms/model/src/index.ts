import { publication, translation } from "@zfs/cms";
import { z } from "zod";
export const missingPage = z.object({
  code: z.enum(["PAGE_NOT_FOUND", "TRANSLATION_MISSING"]),
});
export const page = translation.extend({
  content: z.string().trim().min(1).max(100000),
});
export const revision = page.extend({ status: publication }).refine(
  ({ slug }) => {
    const [first] = slug.toLowerCase().split("/");
    return !["api", "dashboard", "home"].includes(first) || slug === "home";
  },
  { message: "Reserved path", path: ["slug"] },
);
export const publishedPage = page.extend({
  alternates: z.array(page.pick({ locale: true, slug: true })),
});
export type Revision = z.infer<typeof revision>;
export type PublishedPage = z.infer<typeof publishedPage>;
export const navigation = page.pick({ slug: true, title: true }).array();
export const publishedGroups = publishedPage.shape.alternates.array();
