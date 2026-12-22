import { languages } from "@cms-example/model/languages";
import { getLocale, getTranslations } from "next-intl/server";
import project from "../../../../../../config.json";

const Header = async ({
  alternates,
}: {
  alternates?: { locale: string; slug: string }[];
}) => {
  const locale = await getLocale();
  const t = await getTranslations("common");
  const links =
    alternates ??
    languages.locales.map((l) => {
      return { locale: l.id, slug: "" };
    });
  return (
    <header className="w-full mx-auto max-w-5xl px-6 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <a className="font-semibold" href={languages.href(locale)}>
          {project.title}
        </a>
        <a href={languages.href(locale, "dashboard/cms")} className="underline">
          {t("editor")}
        </a>
        {languages.enabled && (
          <nav className="flex flex-wrap gap-4" aria-label={t("language")}>
            {links.map(({ locale: id, slug }) => {
              return (
                <a
                  key={id}
                  lang={id}
                  hrefLang={id}
                  href={languages.href(id, slug)}
                  aria-current={locale === id ? "true" : undefined}
                  className="underline aria-current:font-bold"
                >
                  {new Intl.DisplayNames([id], { type: "language" }).of(id)}
                </a>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
};
export default Header;
