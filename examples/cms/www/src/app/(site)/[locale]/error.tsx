"use client";
import { Button } from "@zfs/ui";
import { useTranslations } from "next-intl";

const SiteError = ({ reset }: { reset: () => void }) => {
  const t = useTranslations("common");
  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <h1 className="mb-6 text-3xl">{t("error")}</h1>
      <Button onPress={reset}>{t("retry")}</Button>
    </main>
  );
};
export default SiteError;
