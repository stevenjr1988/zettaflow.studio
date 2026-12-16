import { routing } from "@project/i18n";
import { I18nProvider } from "@zfs/i18n-react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import project from "../../../../../../project.json" with { type: "json" };
import "../../globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
	title: {
		default: project.title,
		template: `%s • ${project.title}`,
	},
};

const RootLayout = async ({
	children,
	navigation,
	params,
}: {
	children: ReactNode;
	navigation: ReactNode;
	params: Promise<{ locale: string }>;
}) => {
	const segment = (await params).locale;
	const locale = routing.find(segment);
	if (!locale) {
		notFound();
	}
	setRequestLocale(locale.id);
	const years = new Intl.NumberFormat(locale.id, { useGrouping: false });

	return (
		<html lang={locale.id} dir={locale.dir}>
			<body className="min-h-dvh flex flex-col bg-uswds-gray-90 text-white antialiased">
				<NextIntlClientProvider>
					<I18nProvider locale={locale.id}>
						{navigation}
						{children}
						<footer className="bg-uswds-gray-80 p-4">
							<span>
								<bdi dir="ltr">
									© {years.format(2024)}–
									{years.format(new Date().getUTCFullYear())}
								</bdi>{" "}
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
