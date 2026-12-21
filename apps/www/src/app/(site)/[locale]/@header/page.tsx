import { GMSI } from "@project/gmsi";
import { cookieName, routing } from "@project/i18n";
import { LanguageSelector, Link } from "@project/i18n-next/navigation";
import { getTranslations } from "next-intl/server";
import { getNavigation } from "@/site";
import project from "../../../../../../../project.json" with { type: "json" };

const Header = async ({ params }: { params: Promise<{ locale: string }> }) => {
	const { locale: segment } = await params;
	const locale = routing.find(segment);
	if (!locale) {
		return null;
	}
	const [links, t] = await Promise.all([
		getNavigation(locale.id).catch((error: unknown) => {
			console.error("CMS navigation unavailable", error);
			return [];
		}),
		getTranslations({ locale: locale.id }),
	]);
	const navigation = links.length > 0 && (
		<nav>
			<ul className="flex flex-wrap items-center gap-x-4">
				{links.map(({ path, linkTitle }) => (
					<li key={path}>
						<Link
							className="inline-flex min-h-8 items-center wrap-anywhere"
							href={path}
						>
							{linkTitle}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	);
	return (
		<header className="bg-uswds-gray-80 p-4 flex flex-wrap items-center justify-between gap-4 border-b border-uswds-gray-70">
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-50 focus:rounded-md focus:bg-neutral-900 focus:px-4 focus:py-2 focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-blue-500"
			>
				{t("skip")}
			</a>
			<div className="flex flex-wrap items-center gap-x-8">
				<Link href="/" className="text-2xl">
					{project.title}
				</Link>
				{navigation}
			</div>
			<LanguageSelector
				languageIcon={
					<GMSI.Translate
						size={20}
						className="shrink-0 text-uswds-mint-cool-20"
					/>
				}
				selectedIcon={<GMSI.Check size={20} className="shrink-0" />}
				current={locale}
				locales={routing.locales}
				defaultLocale={routing.fallback.id}
				cookieName={cookieName}
				languageLabel={t("language")}
				currentLabel={t("currentLanguage")}
			/>
		</header>
	);
};
export default Header;
