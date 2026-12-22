import { languages } from "@cms-example/model/languages";
import { type NextRequest, NextResponse } from "next/server";
export const proxy = (request: NextRequest) => {
  const url = request.nextUrl.clone();
  const [, prefix, ...parts] = url.pathname.split("/");
  const selected = languages.enabled ? languages.resolve(prefix) : undefined;
  if (selected && prefix !== selected.prefix) {
    url.pathname = `/${[selected.prefix, ...parts].join("/")}`;
    return NextResponse.redirect(url);
  }
  const headers = new Headers(request.headers);
  headers.set("x-project-locale", selected?.id ?? languages.defaultLocale);
  headers.set("x-zfs-unprefixed", selected ? "no" : "yes");
  return NextResponse.next({ request: { headers } });
};
export const config = {
  matcher: [
    "/((?!_api_(?:/|$)|api/|_next/|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
