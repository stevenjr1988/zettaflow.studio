import "../../globals.css";
import { languages } from "@cms-example/model/languages";
import { direction } from "@zfs/i18n";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
  const locale = await getLocale();
  const t = await getTranslations("common");
  return (
    <html lang={locale} dir={direction(locale)}>
      <body>
        <NextIntlClientProvider>
          <header className="mx-auto max-w-5xl px-6 pt-10 flex flex-wrap gap-6">
            <a className="underline" href={languages.href(locale)}>
              {t("home")}
            </a>
            <nav className="flex flex-wrap gap-4" aria-label={t("language")}>
              {languages.locales.map(({ id }) => {
                return (
                  <a
                    key={id}
                    lang={id}
                    className="underline"
                    href={languages.href(id, "dashboard/cms")}
                  >
                    {id}
                  </a>
                );
              })}
            </nav>
          </header>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
};
export default DashboardLayout;
