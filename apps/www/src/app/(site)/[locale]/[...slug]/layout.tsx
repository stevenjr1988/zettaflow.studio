import type { CmsParams } from "@project/cms/next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { resolvePage } from "@/site";

// A missing path belongs to the parent locale's general 404 boundary.
const PageLayout = async ({
	params,
	children,
}: {
	params: CmsParams;
	children: ReactNode;
}) => {
	const result = await resolvePage(params);
	if ("code" in result && result.code === "PAGE_NOT_FOUND") {
		notFound();
	}
	return children;
};
export default PageLayout;
