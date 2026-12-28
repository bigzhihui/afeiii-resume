import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { appDescription, appTitle } from "@reactive-resume/utils/brand";
import { renderPage } from "./prerender";

beforeEach(() => {
	vi.stubGlobal("__APP_VERSION__", "test");
});

afterEach(() => {
	vi.unstubAllGlobals();
});

it("shows the anonymous PDF check and account requirement in Chinese search and first paint", async () => {
	const { title, description, html } = await renderPage("home", "zh-CN");
	expect(title).toBe(appTitle);
	expect(description).toBe(appDescription);
	expect(title).toContain("简历模板");
	expect(description).toContain("登录后");
	expect(description).toContain("免登录");
	const hero = html.split('id="top"')[1]?.split('id="write"')[0] ?? "";
	expect(hero).toContain('href="/dashboard"');
	expect(hero).toContain("登录后");
	expect(hero).toMatch(/href="\/ats-checker"[^>]*>免登录检查 PDF/);
	expect(hero).toContain('href="#guide"');
});

it("links Chinese visitors to complete template previews and explains how to apply a layout", async () => {
	const { html } = await renderPage("home", "zh-CN");
	const guide = html.split('id="guide"')[1]?.split("</section>")[0] ?? "";
	for (const name of ["kakuna", "lapras", "azurill"]) {
		expect(guide).toContain('href="/templates/pdf/' + name + '.pdf"');
		expect(guide).toContain('src="/templates/jpg/' + name + '.jpg"');
	}
	expect(guide).toContain("新建空白简历");
	expect(guide).toContain("检测文字版示例");
	expect(guide).toContain('href="/dashboard"');
	expect(html.split("<footer").at(-1)).toContain('href="#guide"');
	const english = await renderPage("home", "en-US");
	expect(english.html).not.toContain('href="#guide"');
	expect(english.html).toContain('href="#design"');
});
