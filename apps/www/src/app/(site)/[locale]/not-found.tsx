"use client";
import { routing } from "@project/i18n";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

const NotFound = () => {
	const t = useTranslations();
	const locale = routing.find(useLocale()) ?? routing.fallback;
	return (
		<main id="main" className="flex-1 p-4">
			<h1>{t("missing")}</h1>
			<Link
				className="inline-flex min-h-11 items-center underline"
				href={routing.href("/", locale, true)}
			>
				{t("home")}
			</Link>
		</main>
	);
};
export default NotFound;
