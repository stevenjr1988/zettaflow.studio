import { routing } from "@project/i18n";
import { I18nProvider } from "@zfs/i18n-react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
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
	header,
	footer,
	params,
}: {
	children: ReactNode;
	header: ReactNode;
	footer: ReactNode;
	params: Promise<{ locale: string }>;
}) => {
	const segment = (await params).locale;
	const locale = routing.find(segment);
	if (!locale) {
		notFound();
	}

	return (
		<html lang={locale.id} dir={locale.dir}>
			<body className="min-h-dvh flex flex-col bg-uswds-gray-90 text-white antialiased">
				<NextIntlClientProvider>
					<I18nProvider locale={locale.id}>
						{header}
						{children}
						{footer}
					</I18nProvider>
				</NextIntlClientProvider>
			</body>
		</html>
	);
};
export default RootLayout;
