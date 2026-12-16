import { homeLocales, pageMetadata } from "@/lib/seo";
export const generateMetadata = async ({
	params,
}: {
	params: Promise<{ locale: string }>;
}) => pageMetadata("/", (await params).locale, homeLocales);

const Page = () => {
	return <main id="main" className="flex-1 flex flex-col p-4 gap-4"></main>;
};

export default Page;
