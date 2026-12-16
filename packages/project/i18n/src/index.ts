import { createLocales } from "@zfs/i18n";
import project from "../../../../project.json" with { type: "json" };
export const routing = createLocales(
	project.i18n.locales,
	project.i18n.defaultLocale,
);
export const cookieName = `${project.prefix}_locale`;
