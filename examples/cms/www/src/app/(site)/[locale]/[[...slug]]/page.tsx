import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { homeLocales, type PageProps, pageMetadata, resolvePage } from "@/site";
import Home from "../Home";
export const generateMetadata = async ({ params }: PageProps) => {
  const page = await resolvePage(params);
  if (!(await params).slug) {
    return {
      title: "title" in page ? page.seoTitle || page.title : undefined,
      description: "seoDescription" in page ? page.seoDescription : undefined,
      ...pageMetadata({ locale: await getLocale(), slug: "" }, homeLocales),
    };
  }
  if ("code" in page) {
    return { robots: { index: false } };
  }
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || undefined,
    ...pageMetadata(page, page.alternates),
  };
};
const Article = async ({ params }: PageProps) => {
  const page = await resolvePage(params);
  const content =
    "code" in page ? null : (
      <article>
        <h1 className="text-4xl font-semibold my-10">{page.title}</h1>
        <div className="whitespace-pre-wrap break-words leading-8">
          {page.content}
        </div>
      </article>
    );
  if (!(await params).slug) {
    return <Home>{content}</Home>;
  }
  if ("code" in page) {
    if (page.code === "TRANSLATION_MISSING") {
      notFound();
    }
    return null;
  }
  return <main className="max-w-3xl mx-auto px-6 py-12">{content}</main>;
};
export default Article;
