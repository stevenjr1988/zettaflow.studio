"use client";
import { useTranslations } from "next-intl";

// Render only after the page has checked for missing resources.
const LoadingFallback = () => {
	const t = useTranslations();
	return <p role="status">{t("loading")}</p>;
};
export default LoadingFallback;
