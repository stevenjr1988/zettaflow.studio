"use client";
import { type Revision, revision } from "@cms-example/model";
import { languages } from "@cms-example/model/languages";
import { direction } from "@zfs/i18n";
import { Button } from "@zfs/ui";
import { useTranslations } from "next-intl";
import { useState } from "react";

const fields =
  "block w-full border rounded-lg border-slate-400 p-2 mt-1 bg-white";
export const Editor = ({ initialLocale }: { initialLocale: string }) => {
  const t = useTranslations("editor");
  const [token, setToken] = useState("");
  const [items, setItems] = useState<Revision[] | null>(null);
  const [id, select] = useState("");
  const [locale, setLocale] = useState(initialLocale);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const pages = new Map(
    items?.map((p) => {
      return [p.pageId, p.title];
    }),
  );
  const current =
    items?.find((x) => {
      return x.pageId === id && x.locale === locale && x.status === "draft";
    }) ??
    items?.find((x) => {
      return x.pageId === id && x.locale === locale;
    });
  const request = async (body?: Revision) => {
    if (busy) {
      return;
    }
    setBusy(true);
    setNotice("");
    const submit = async () => {
      const response = await fetch("/_api_/www/v1/editor/pages", {
        method: body ? "PUT" : "GET",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!response.ok) {
        setNotice(
          t(
            response.status === 401
              ? "unauthorized"
              : response.status === 409
                ? "conflict"
                : "error",
          ),
        );
        return;
      }
      if (body) {
        const saved = revision.parse(await response.json());
        setItems((old) => {
          return [
            saved,
            ...(old ?? []).filter((x) => {
              return (
                x.pageId !== id ||
                x.locale !== locale ||
                (saved.status === "draft" && x.status === "published")
              );
            }),
          ];
        });
        setNotice(t("saved"));
      } else {
        setItems(revision.array().parse(await response.json()));
      }
    };
    await submit()
      .catch(() => {
        setNotice(t("error"));
      })
      .finally(() => {
        setBusy(false);
      });
  };
  return (
    <>
      {!items ? (
        <form
          className="max-w-md space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void request();
          }}
        >
          <label className="block">
            {t("token")}
            <input
              className={fields}
              type="password"
              autoComplete="off"
              value={token}
              required
              onChange={(e) => {
                return setToken(e.target.value);
              }}
            />
          </label>
          <Button type="submit" isDisabled={busy}>
            {t("open")}
          </Button>
        </form>
      ) : (
        <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
          <aside className="flex flex-col gap-3 items-start">
            <Button
              isDisabled={busy}
              onPress={() => {
                select(crypto.randomUUID());
                setNotice("");
              }}
            >
              {t("new")}
            </Button>
            {Array.from(pages, ([key, title]) => {
              return (
                <button
                  type="button"
                  disabled={busy}
                  className="text-start underline aria-pressed:font-bold"
                  key={key}
                  aria-pressed={key === id}
                  onClick={() => {
                    select(key);
                    setNotice("");
                  }}
                >
                  {title}
                </button>
              );
            })}
            <button
              className="mt-6 underline"
              disabled={busy}
              type="button"
              onClick={() => {
                setToken("");
                setItems(null);
                select("");
                setNotice("");
              }}
            >
              {t("logout")}
            </button>
          </aside>
          {!id ? (
            <p>{t("empty")}</p>
          ) : (
            <div>
              <label>
                {t("locale")}
                <select
                  disabled={busy}
                  value={locale}
                  className={fields}
                  onChange={(e) => {
                    setLocale(e.target.value);
                    setNotice("");
                  }}
                >
                  {languages.locales.map((l) => {
                    return (
                      <option key={l.id} value={l.id}>
                        {l.id}
                      </option>
                    );
                  })}
                </select>
              </label>
              <form
                key={id + locale}
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = Object.fromEntries(
                    new FormData(e.currentTarget),
                  );
                  const publish =
                    (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                      "value",
                    ) === "publish";
                  const parsed = revision.safeParse({
                    ...data,
                    pageId: id,
                    locale,
                    status: publish ? "published" : "draft",
                  });
                  if (parsed.success) {
                    void request(parsed.data);
                  } else {
                    setNotice(t("hint"));
                  }
                }}
              >
                <fieldset disabled={busy} className="space-y-4 mt-4">
                  {current && <p>{t(current.status)}</p>}
                  {(
                    [
                      "title",
                      "slug",
                      "content",
                      "seoTitle",
                      "seoDescription",
                    ] as const
                  ).map((key) => {
                    return (
                      <label key={key} htmlFor={key} className="block">
                        {t(key === "title" ? "heading" : key)}
                        {key === "content" ? (
                          <textarea
                            required
                            className={fields}
                            id={key}
                            name={key}
                            rows={8}
                            maxLength={100000}
                            dir={direction(locale)}
                            defaultValue={current?.content}
                          />
                        ) : (
                          <input
                            id={key}
                            name={key}
                            className={fields}
                            dir={direction(locale)}
                            required={key === "title" || key === "slug"}
                            maxLength={
                              key === "slug"
                                ? 180
                                : key === "seoDescription"
                                  ? 500
                                  : 200
                            }
                            defaultValue={current?.[key]}
                          />
                        )}
                        {key === "slug" && <small>{t("hint")}</small>}
                      </label>
                    );
                  })}
                  <div className="flex gap-4">
                    <button
                      className="border rounded-full px-4 py-2"
                      type="submit"
                      value="draft"
                    >
                      {t("save")}
                    </button>
                    <button
                      className="bg-indigo-700 text-white rounded-full px-4 py-2"
                      type="submit"
                      value="publish"
                    >
                      {t("publish")}
                    </button>
                  </div>
                </fieldset>
              </form>
            </div>
          )}
        </div>
      )}
      <p className="my-4" role="status">
        {notice}
      </p>
    </>
  );
};
