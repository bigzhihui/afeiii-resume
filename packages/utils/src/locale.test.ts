import { describe, expect, it } from "vitest";
import { getLocaleAlternates, localizedUrl } from "./locale";

describe("locale URLs", () => {
	it("keeps the default locale on the plain address and puts others in the locale parameter", () => {
		expect(localizedUrl("https://rxresu.me/?locale=de-DE", "zh-CN")).toBe("https://rxresu.me/");
		expect(localizedUrl("https://rxresu.me/", "en-US")).toBe("https://rxresu.me/?locale=en-US");
		expect(localizedUrl("https://rxresu.me/", "de-DE")).toBe("https://rxresu.me/?locale=de-DE");
	});

	it("only advertises the indexable Chinese address", () => {
		expect(getLocaleAlternates("https://rxresu.me/")).toEqual([
			{ hreflang: "zh-CN", href: "https://rxresu.me/" },
			{ hreflang: "x-default", href: "https://rxresu.me/" },
		]);
	});
});
