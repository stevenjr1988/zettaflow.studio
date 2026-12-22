import { languages } from "@cms-example/model/languages";
import { getLocale, getTranslations } from "next-intl/server";

const Missing = async ({ translation = false }: { translation?: boolean }) => {
  const t = await getTranslations("common");
  const locale = await getLocale();
  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <p className="text-indigo-700">404</p>
      <h1 className="my-6 text-4xl font-semibold">
        {t(translation ? "untranslated" : "missing")}
      </h1>
      <a className="underline" href={languages.href(locale)}>
        {t("home")}
      </a>
    </main>
  );
};
export default Missing;
