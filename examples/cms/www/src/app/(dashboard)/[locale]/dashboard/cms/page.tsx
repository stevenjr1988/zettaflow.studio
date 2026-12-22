import { getLocale, getTranslations } from "next-intl/server";
import { Editor } from "./Editor";
export const metadata = { robots: { index: false, follow: false } };
const Dashboard = async () => {
  const t = await getTranslations("editor");
  return (
    <main className="mx-auto max-w-5xl w-full px-6 py-10">
      <h1 className="text-4xl font-semibold mb-8">{t("title")}</h1>
      <Editor initialLocale={await getLocale()} />
    </main>
  );
};
export default Dashboard;
