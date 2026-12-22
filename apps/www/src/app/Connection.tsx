"use client";
import { getStatus } from "@zfs/api-client/client";
import { Button } from "@zfs/ui";
import { useTranslations } from "next-intl";
import { useState } from "react";
export function Connection({ initial }: { initial: boolean }) {
  const [online, setOnline] = useState(initial);
  const t = useTranslations("common");
  return (
    <div className="flex flex-wrap items-center gap-4 justify-between border-t border-slate-200 pt-6">
      <p role="status">{t(online ? "online" : "offline")}</p>
      <Button
        onPress={async () => {
          setOnline(
            await getStatus("www").then(
              () => true,
              () => false,
            ),
          );
        }}
      >
        {t("refresh")}
      </Button>
    </div>
  );
}
