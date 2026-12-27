import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");

test("the resume page links to the ad notice and translates the privacy boundary", () => {
	const page = read("apps/web/src/features/privacy/page.tsx");
	const links = JSON.parse(read("apps/web/src/lib/afeiii-links.json"));
	assert.equal(links.advertising, "https://afeiii.com/privacy/#advertising");
	assert.ok(page.includes("href={advertising}"));
	assert.ok(page.includes("href={portalPrivacy}"));
	assert.ok(page.includes('id="privacy.advertising"'));
	for (const lang of ["en-US", "zh-CN"]) {
		const catalog = read("apps/web/locales/" + lang + ".po");
		assert.match(catalog, /msgid "privacy.advertising"\s+msgstr "[^"]*AdSense/);
	}
});
