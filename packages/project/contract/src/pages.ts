import { z } from "zod";

const locale = z.string().regex(/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]+)*$/);
const linkTitle = z.string().trim().nonempty();
const publicPath = z.string().regex(/^\/(?!\/)[^\\?#\s]*$/);
const availableLocales = z.array(locale).nonempty();
export const PublishedPagesSchema = z
	.array(z.object({ path: publicPath, availableLocales }))
	.meta({ id: "PublishedPages" });
export const NavigationQuerySchema = z
	.object({ locale })
	.meta({ id: "NavigationQuery" });
export const NavigationSchema = z
	.array(
		z.object({
			path: publicPath,
			linkTitle,
		}),
	)
	.meta({ id: "Navigation" });
export const InvalidNavigationQuerySchema = z
	.object({ code: z.literal("INVALID_NAVIGATION_QUERY") })
	.meta({ id: "InvalidNavigationQuery" });
export const PageQuerySchema = z
	.object({
		path: z.string().startsWith("/"),
		locale,
	})
	.meta({ id: "PageQuery" });
export const PageContentSchema = z
	.object({
		linkTitle,
		title: z.string(),
		body: z.string(),
		availableLocales,
	})
	.meta({ id: "PageContent" });
export type PageContent = z.infer<typeof PageContentSchema>;
export const PageErrorSchema = z
	.discriminatedUnion("code", [
		z.object({ code: z.literal("PAGE_NOT_FOUND") }),
		z.object({ code: z.literal("TRANSLATION_MISSING"), availableLocales }),
	])
	.meta({ id: "PageError" });
export const InvalidPageQuerySchema = z
	.object({ code: z.literal("INVALID_PAGE_QUERY") })
	.meta({ id: "InvalidPageQuery" });
