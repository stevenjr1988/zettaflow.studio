import "server-only";
import { cmsCacheBudget, createCmsCache } from "./cms-cache";

// Only public, anonymous resources. Each server process can rebuild its own cache.
const entries = createCmsCache(cmsCacheBudget(process.env.CMS_CACHE_MAX_MB));
const decoder = new TextDecoder();

export const fetchPublicCms = async <T>(
	url: URL,
	schema: { parse: (value: unknown) => T },
) => {
	const key = url.href;
	const parse = (body: ArrayBuffer) =>
		schema.parse(JSON.parse(decoder.decode(body)));
	const cached = entries.get(key);
	const response = await fetch(url, {
		cache: "no-store",
		headers: cached ? { "If-None-Match": cached.etag } : {},
	});
	if (response.status === 304 && cached) {
		return { ok: true, data: parse(cached.body) } as const;
	}
	if (!response.ok) {
		entries.remove(key);
		return { ok: false, response } as const;
	}
	const body = await response.arrayBuffer();
	const data = parse(body);
	const etag = response.headers.get("etag");
	if (
		etag &&
		!response.headers.get("cache-control")?.toLowerCase().includes("no-store")
	) {
		entries.set(key, etag, body);
	} else {
		entries.remove(key);
	}
	return { ok: true, data } as const;
};
