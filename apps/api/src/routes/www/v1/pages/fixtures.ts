import type { PageContent } from "@project/contract";

type Translation = {
	linkTitle: string;
	status: "draft" | "scheduled" | "published" | "archived";
	content?: Omit<PageContent, "linkTitle" | "availableLocales">;
};
type Page = {
	inNavigation: boolean;
	translations: Record<string, Translation>;
};

export const isPublished = (
	translation?: Translation,
): translation is Translation & {
	content: NonNullable<Translation["content"]>;
} =>
	translation?.status === "published" &&
	Boolean(translation.content?.title.trim() && translation.content.body.trim());

export const publishedLocales = (page: Page) =>
	Object.keys(page.translations).filter((id) =>
		isPublished(page.translations[id]),
	);

// Menu order follows insertion order. A label can precede the translated body.
export const pages = new Map<string, Page>([
	[
		"/about",
		{
			inNavigation: true,
			translations: {
				"en-US": {
					linkTitle: "About",
					status: "published",
					content: {
						title: "About",
						body: "Welcome to our site. This page is served by the content API.",
					},
				},
				"he-IL": {
					linkTitle: "אודות",
					status: "published",
					content: {
						title: "אודות",
						body: "ברוכים הבאים לאתר שלנו. תוכן הדף מגיע מממשק התוכן.",
					},
				},
				"zh-Hans-CN": { status: "draft", linkTitle: "关于我们" },
			},
		},
	],
	[
		"/test",
		{
			inNavigation: true,
			translations: {
				"en-US": {
					linkTitle: "Test",
					status: "published",
					content: {
						title: "Test",
						body: "Welcome to our site. This page is served by the content API.",
					},
				},
			},
		},
	],
]);
