import type { CmsParams } from "@project/cms/next";
import { notFound } from "next/navigation";
import { pageMetadata, resolvePage } from "@/site";

type Props = { params: CmsParams };
export const generateMetadata = async ({ params }: Props) => {
	const { locale, slug } = await params;
	const result = await resolvePage(params);
	return "code" in result
		? { robots: { index: false } }
		: {
				title: result.title,
				...pageMetadata(`/${slug.join("/")}`, locale, result.availableLocales),
			};
};

const Page = async ({ params }: Props) => {
	const result = await resolvePage(params);
	if ("code" in result) {
		// The layout handles unknown paths. This segment handles missing translations.
		if (result.code === "TRANSLATION_MISSING") {
			notFound();
		}
		return null;
	}
	return (
		<main id="main" className="flex-1 flex flex-col gap-4 p-4">
			<h1 className="text-5xl">{result.title}</h1>
			<p className="max-w-prose">{result.body}</p>
		</main>
	);
};
export default Page;
