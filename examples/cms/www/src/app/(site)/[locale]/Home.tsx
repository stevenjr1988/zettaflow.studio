import { languages } from "@cms-example/model/languages";
import { getLocale, getTranslations } from "next-intl/server";
import { getNavigation } from "@/site";

const Home = async ({ children }: { children: React.ReactNode }) => {
  const locale = await getLocale();
  const t = await getTranslations();
  const links = (await getNavigation(locale)).filter((link) => {
    return link.slug !== "home";
  });
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 text-slate-950">
      {children ?? (
        <h1 className="my-8 text-4xl font-semibold">{t("site.title")}</h1>
      )}
      {links?.length ? (
        <section>
          <h2 className="mb-4 text-xl font-semibold">{t("site.pages")}</h2>
          <ul className="space-y-3">
            {links.map((link) => {
              return (
                <li key={link.slug}>
                  <a
                    className="underline text-indigo-700"
                    href={languages.href(locale, link.slug)}
                  >
                    {link.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </main>
  );
};
export default Home;
