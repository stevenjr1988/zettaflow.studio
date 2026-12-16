import type { Locales } from "@zfs/i18n";
import { type NextRequest, NextResponse } from "next/server";

export const createLocaleProxy =
	(routing: Locales, cookieName: string) => (request: NextRequest) => {
		const url = request.nextUrl.clone();
		const result = routing.resolve(
			url.pathname,
			request.cookies.get(cookieName)?.value,
		);
		if (result.target !== url.pathname) {
			url.pathname = result.target;
			const permanent =
				result.explicit && process.env.NODE_ENV === "production";
			const response = NextResponse.redirect(url, permanent ? 308 : 307);
			if (!permanent) {
				response.headers.set("Cache-Control", "private, no-store");
			}
			if (!result.explicit) {
				response.headers.set("Vary", "Cookie");
			}
			return response;
		}
		if (result.explicit) {
			return NextResponse.next();
		}
		// The internal ID distinguishes bare URLs from explicit default-language links.
		url.pathname = `/${result.locale.id}${result.path === "/" ? "" : result.path}`;
		const response = NextResponse.rewrite(url);
		response.headers.set("Cache-Control", "private, no-store");
		response.headers.set("Vary", "Cookie");
		return response;
	};
