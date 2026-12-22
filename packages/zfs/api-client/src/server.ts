import "server-only";
import type { Audience } from "@zfs/contracts";
import { status } from "./request";

export const API_URL = `http://127.0.0.1:${process.env.ZFS_API_PORT ?? 3002}`;
export const getStatus = status.bind(null, API_URL);

// Keep the target local and forward only headers used by the API.
export function createApiProxy(app: Audience) {
  return async function forward(request: Request) {
    const url = new URL(request.url);
    const prefix = `/_api_/${app}/`;
    if (!url.pathname.startsWith(prefix) || /%(?:2f|5c|25)/i.test(url.pathname))
      return Response.json({ code: "NOT_FOUND" }, { status: 404 });
    const target = new URL(API_URL);
    target.pathname = url.pathname.slice("/_api_".length);
    target.search = url.search;
    const headers = new Headers();
    for (const key of [
      "accept",
      "accept-language",
      "content-type",
      "if-none-match",
      "if-modified-since",
      "if-match",
      "authorization",
    ]) {
      const value = request.headers.get(key);
      if (value !== null) headers.set(key, value);
    }
    const body =
      request.method === "GET" || request.method === "HEAD"
        ? undefined
        : request.body;
    const init: RequestInit & { duplex: "half" } = {
      method: request.method,
      headers,
      body,
      duplex: "half",
      signal: request.signal,
      redirect: "manual",
      cache: "no-store",
    };
    const upstream = await fetch(target, init).catch(() => null);
    if (!upstream)
      return Response.json({ code: "API_UNREACHABLE" }, { status: 502 });
    const out = new Headers(upstream.headers);
    for (const key of [
      "connection",
      "content-encoding",
      "content-length",
      "transfer-encoding",
      "keep-alive",
      "set-cookie",
      "upgrade",
      "trailer",
      "proxy-authenticate",
    ])
      out.delete(key);
    return new Response(upstream.body, {
      status: upstream.status,
      headers: out,
    });
  };
}
