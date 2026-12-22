import { type PageProps as Props, resolvePage } from "@/site";
import Header from "../Header";

const PageHeader = async ({ params }: Props) => {
  const result = await resolvePage(params).catch(() => {
    return null;
  });
  return (
    <Header
      alternates={
        result && "alternates" in result ? result.alternates : undefined
      }
    />
  );
};
export default PageHeader;
