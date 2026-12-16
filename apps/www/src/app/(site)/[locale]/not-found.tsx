"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const NotFound = () => {
	const t = useTranslations();
	return (
		<main id="main" className="flex-1 p-4">
			<h1>{t("missing")}</h1>
			<Link className="inline-flex min-h-11 items-center underline" href="/">
				{t("home")}
			</Link>
		</main>
	);
};
export default NotFound;
