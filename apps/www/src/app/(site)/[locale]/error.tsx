"use client";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

const ErrorPage = ({ error, retry }: { error: unknown; retry: () => void }) => {
	const t = useTranslations();
	useEffect(() => {
		console.error(error);
	}, [error]);
	return (
		<main id="main">
			<h1>{t("error")}</h1>
			<button className="min-h-11 p-2" type="button" onClick={() => retry()}>
				{t("retry")}
			</button>
		</main>
	);
};
export default ErrorPage;
