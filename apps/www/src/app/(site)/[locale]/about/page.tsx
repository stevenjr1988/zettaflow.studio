import { routing } from "@project/i18n";
import { getTranslations } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };
const translations = async ({ params }: Props) =>
	getTranslations({
		locale: routing.find((await params).locale)?.id ?? routing.fallback.id,
	});
export const generateMetadata = async (props: Props) => ({
	title: (await translations(props))("about"),
});
const Page = async (props: Props) => {
	const t = await translations(props);
	return (
		<main id="main" className="flex-1 flex flex-col p-4">
			<h1 className="text-5xl">{t("about")}</h1>
		</main>
	);
};
export default Page;
