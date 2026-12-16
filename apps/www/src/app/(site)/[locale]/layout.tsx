import { GMSI } from "@project/gmsi";
import { cookieName, routing } from "@project/i18n";
import { I18nProvider } from "@zfs/i18n-react";
import { BrowserLanguageSelector } from "@zfs/i18n-react/browser";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import project from "../../../../../../project.json" with { type: "json" };
import "../../globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
	title: {
		default: project.title,
		template: `%s | ${project.title}`,
	},
};

export const generateStaticParams = () =>
	Array.from(
		new Set([
			routing.fallback.id,
			...routing.locales.map(({ prefix }) => prefix),
		]),
		(locale) => ({ locale }),
	);
const RootLayout = async ({
	children,
	params,
}: {
	children: ReactNode;
	params: Promise<{ locale: string }>;
}) => {
	const segment = (await params).locale;
	const locale = routing.find(segment);
	if (!locale) {
		notFound();
	}
	setRequestLocale(locale.id);
	const t = await getTranslations();
	return (
		<html lang={locale.id} dir={locale.dir}>
			<body className="min-h-dvh flex flex-col bg-uswds-gray-90 text-white antialiased">
				<NextIntlClientProvider>
					<I18nProvider locale={locale.id}>
						<header className="bg-uswds-gray-80 p-4 flex flex-wrap items-center justify-between gap-4">
							<a
								href="#main"
								className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-50 focus:rounded-md focus:bg-neutral-900 focus:px-4 focus:py-2 focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-blue-500"
							>
								{t("skip")}
							</a>
							<div className="flex items-center gap-4">
								<span>{project.title}</span>
							</div>
							<nav>
								<ul>
									<li>
										<Link
											className="inline-flex min-h-11 items-center"
											href={routing.href(
												"/about",
												locale,
												segment === locale.prefix,
											)}
										>
											{t("about")}
										</Link>
									</li>
								</ul>
							</nav>
							<BrowserLanguageSelector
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
						{children}
						<footer className="bg-uswds-gray-80 p-4">
							<span>
								© 2024–
								{new Intl.DateTimeFormat(locale.id, {
									year: "numeric",
									timeZone: "UTC",
								}).format(new Date())}{" "}
								• {project.title}
							</span>
						</footer>
					</I18nProvider>
				</NextIntlClientProvider>
			</body>
		</html>
	);
};
export default RootLayout;
