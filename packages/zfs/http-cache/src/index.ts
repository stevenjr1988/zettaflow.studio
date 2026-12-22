const mib = 1024 * 1024;

export const cacheBudget = (setting?: string) => {
  const value = setting?.trim() || "64";
  const bytes = Number(value) * mib;
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(bytes)) {
    throw new Error("Cache budget must be a non-negative whole number of MiB");
  }
  return bytes;
};

type Entry = { etag: string; body: ArrayBuffer; size: number };

export const createCache = (budget: number) => {
  const entries = new Map<string, Entry>();
  let used = 0;

  const remove = (key: string) => {
    const entry = entries.get(key);
    if (entry) {
      used -= entry.size;
      entries.delete(key);
    }
  };

  const get = (key: string) => {
    const entry = entries.get(key);
    if (entry) {
      // Map iteration starts with the least recently used entry.
      entries.delete(key);
      entries.set(key, entry);
    }
    return entry;
  };

  const set = (key: string, etag: string, body: ArrayBuffer) => {
    remove(key);
    // Charge for the exact payload, UTF-16 strings and estimated entry overhead.
    const size = body.byteLength + 2 * (key.length + etag.length) + 256;
    if (size > budget) {
      return;
    }
    for (const oldest of entries.keys()) {
      if (used + size <= budget) {
        break;
      }
      remove(oldest);
    }
    entries.set(key, { etag, body, size });
    used += size;
  };

  return { get, set, remove };
};

// Each instance owns its anonymous response cache and byte budget.
export const createPublicJsonFetcher = (
  budget: number,
  request: typeof fetch = fetch,
) => {
  const entries = createCache(budget);
  const decoder = new TextDecoder();
  return async <T>(url: URL, schema: { parse: (value: unknown) => T }) => {
    const key = url.href;
    const parse = (body: ArrayBuffer) =>
      schema.parse(JSON.parse(decoder.decode(body)));
    const cached = entries.get(key);
    const response = await request(url, {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(5000),
      headers: cached ? { "If-None-Match": cached.etag } : {},
    });
    const reusable =
      !/\b(no-store|private)\b/i.test(
        response.headers.get("cache-control") ?? "",
      ) && !response.headers.has("vary");
    if (!reusable) {
      entries.remove(key);
    }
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
    if (etag && reusable) {
      entries.set(key, etag, body);
    } else {
      entries.remove(key);
    }
    return { ok: true, data } as const;
  };
};
