import ar from "../messages/ar-SA.json" with { type: "json" };
import en from "../messages/en-US.json" with { type: "json" };
import he from "../messages/he-IL.json" with { type: "json" };
import zh from "../messages/zh-Hans-CN.json" with { type: "json" };

// import de from "../messages/de-DE.json" with { type: "json" };
// import fr from "../messages/fr-FR.json" with { type: "json" };
// import es from "../messages/es-ES.json" with { type: "json" };
// import hi from "../messages/hi-IN.json" with { type: "json" };
// import ja from "../messages/ja-JP.json" with { type: "json" };
// import ko from "../messages/ko-KR.json" with { type: "json" };
// import ru from "../messages/ru-RU.json" with { type: "json" };
// import th from "../messages/th-TH.json" with { type: "json" };
// import vi from "../messages/vi-VN.json" with { type: "json" };
export const messages: Record<string, typeof en> = {
	"en-US": en,
	"he-IL": he,
	"zh-Hans-CN": zh,
	"ar-SA": ar,
	// "de-DE": de,
	// "es-ES": es,
	// "fr-FR": fr,
	// "ja-JP": ja,
	// "ko-KR": ko,
	// "hi-IN": hi,
	// "th-TH": th,
	// "vi-VN": vi,
	// "ru-RU": ru,
};
