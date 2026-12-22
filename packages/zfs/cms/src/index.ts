import { z } from "zod";
export const translation = z.object({
  pageId: z.uuid(),
  locale: z.string().min(2).max(64),
  slug: z
    .string()
    .trim()
    .normalize()
    .max(180)
    .refine((path) =>
      path
        .split("/")
        .every((segment) => /^[\p{L}\p{N}][\p{L}\p{N}\p{M}-]*$/u.test(segment)),
    ),
  title: z.string().trim().min(1).max(200),
  seoTitle: z.string().trim().max(200),
  seoDescription: z.string().trim().max(500),
});
export const publication = z.enum(["draft", "published"]);
