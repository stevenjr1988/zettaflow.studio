import "./globals.css";
import { direction } from "@zfs/i18n";
import { getLocale } from "next-intl/server";
import Missing from "./Missing";
export default async function GlobalNotFound() {
  const locale = await getLocale();
  return (
    <html lang={locale} dir={direction(locale)}>
      <body>
        <Missing />
      </body>
    </html>
  );
}
