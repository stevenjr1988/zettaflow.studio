const mib = 1024 * 1024;

export const cmsCacheBudget = (setting?: string) => {
	const value = setting?.trim() || "64";
	const bytes = Number(value) * mib;
	if (!/^\d+$/.test(value) || !Number.isSafeInteger(bytes)) {
		throw new Error(
			"CMS_CACHE_MAX_MB must be a non-negative whole number of MiB",
		);
	}
	return bytes;
};

type Entry = { etag: string; body: ArrayBuffer; size: number };

export const createCmsCache = (budget: number) => {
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
