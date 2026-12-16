"use client";
import { useTranslations } from "next-intl";

const TranslationMissing = () => {
	const t = useTranslations();
	return (
		<main id="main" className="flex-1 p-4">
			<h1 className="text-2xl">{t("translationMissing")}</h1>
		</main>
	);
};
export default TranslationMissing;
