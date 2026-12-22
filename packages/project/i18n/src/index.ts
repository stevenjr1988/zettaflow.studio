import { createLocales } from "@zfs/i18n";
import project from "../../../../project.json" with { type: "json" };
export const languages = createLocales(project.i18n);
