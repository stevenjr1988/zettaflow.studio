import "../../globals.css";
import { languages } from "@cms-example/model/languages";
import { direction } from "@zfs/i18n";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import project from "../../../../../config.json";
export const metadata = { title: project.title };
const LocaleLayout = async ({
  header,
  footer,
  children,
  params,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const id = languages.enabled
    ? languages.resolve(locale)?.id
    : locale === "default"
      ? languages.defaultLocale
      : undefined;
  if (!id) {
    notFound();
  }
  return (
    <html lang={id} dir={direction(id)}>
      <body className="min-h-dvh flex flex-col text-slate-950">
        <NextIntlClientProvider>
          {header}
          <div className="flex-1">{children}</div>
          {footer}
        </NextIntlClientProvider>
      </body>
    </html>
  );
};
export default LocaleLayout;
