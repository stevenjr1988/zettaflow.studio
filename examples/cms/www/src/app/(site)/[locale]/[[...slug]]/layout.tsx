import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { type PageProps as Props, resolvePage } from "@/site";

// Resolve before rendering children so unknown paths reach the locale boundary.
const PageLayout = async ({
  params,
  children,
}: Props & { children: ReactNode }) => {
  const result = await resolvePage(params);
  if (
    (await params).slug &&
    "code" in result &&
    result.code === "PAGE_NOT_FOUND"
  ) {
    notFound();
  }
  return children;
};
export default PageLayout;
