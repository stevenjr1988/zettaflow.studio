import { getLocale, getTranslations } from "next-intl/server";
import { homeLocales, pageMetadata } from "@/site";
export const generateMetadata = async () => {
  return pageMetadata({ locale: await getLocale(), slug: "" }, homeLocales);
};
const Home = async () => {
  const t = await getTranslations("www");
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="my-8 text-4xl font-semibold">{t("title")}</h1>
    </main>
  );
};
export default Home;
