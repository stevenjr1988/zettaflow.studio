import { languages } from "./languages";
export const messagesFor = async (id: string) => {
  if (!languages.byId(id)) {
    throw Error("Unsupported locale");
  }
  const [common, editor, site] = await Promise.all([
    import(`../locales/${id}/common.json`),
    import(`../locales/${id}/editor.json`),
    import(`../locales/${id}/system.json`),
  ]);
  return { common: common.default, editor: editor.default, site: site.default };
};
