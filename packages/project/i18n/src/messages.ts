import en from "../messages/en-US.json" with { type: "json" };
import he from "../messages/he-IL.json" with { type: "json" };
import zh from "../messages/zh-Hans-CN.json" with { type: "json" };
export const messages: Record<string, typeof en> = {
	"en-US": en,
	"he-IL": he,
	"zh-Hans-CN": zh,
};
