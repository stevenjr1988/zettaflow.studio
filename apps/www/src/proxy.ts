import { cookieName, routing } from "@project/i18n";
import { createLocaleProxy } from "@zfs/i18n-next";
export const proxy = createLocaleProxy(routing, cookieName);
export const config = {
	matcher: ["/((?!_api_(?:/|$)|_next(?:/|$)|.*\\.[^/]+$).*)"],
};
