import assert from "node:assert/strict";
import { existsSync, lstatSync, readFileSync, readlinkSync } from "node:fs";
import test from "node:test";

test("CLAUDE.md points to AGENTS.md, including Windows link placeholders", () => {
	const file = "CLAUDE.md";
	const target = lstatSync(file).isSymbolicLink() ? readlinkSync(file) : readFileSync(file, "utf8").trim();
	assert.equal(target, "AGENTS.md");
	assert.ok(existsSync(target));
});

const source = new URL("../../portal/public/engagement/", import.meta.url);
test("shared feedback assets match the portal in the six-site workspace", { skip: !existsSync(source) }, () => {
	for (const name of ["catalog.json", "feedbackfin.css", "feedbackfin.js"]) {
		const actual = readFileSync(new URL("../apps/web/public/engagement/" + name, import.meta.url), "utf8");
		const expected = readFileSync(new URL(name, source), "utf8");
		assert.equal(actual.replaceAll("\r\n", "\n"), expected.replaceAll("\r\n", "\n"), name);
	}
});
