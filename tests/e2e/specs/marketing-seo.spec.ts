import { expect, test } from "@playwright/test";

test("marketing metadata follows navigation without leaking into login", async ({ page, baseURL }) => {
	const check = async (path: string) => {
		const href = new URL(path, baseURL).href;
		await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
		await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", href);
		await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute("content", href);
		const title = await page.locator('head meta[property="og:title"]').getAttribute("content");
		expect(title).toBeTruthy();
		await expect(page).toHaveTitle(title ?? "");
		const data = page.locator('head script[type="application/ld+json"]');
		await expect(data).toHaveCount(1);
		expect(JSON.parse((await data.textContent()) || "")["@graph"].at(-1).url).toBe(href);
	};
	// Keep this navigation test independent of the authentication database.
	await page.route("**/api/auth/get-session**", (route) =>
		route.fulfill({ status: 200, contentType: "application/json", body: "null" }),
	);
	await page.goto("/privacy?locale=en-US", { waitUntil: "networkidle" });
	await expect(page.locator("header a[href='/']").first()).toBeVisible();
	await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
	await page.evaluate(() => {
		document.documentElement.dataset.spa = "ready";
	});
	await check("/privacy?locale=en-US");
	await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
	await page.locator("header a[href='/']").first().click();
	await check("/");
	await expect(page.locator('head meta[name="robots"]')).toHaveCount(0);
	await page.locator("a[href='/ats-checker']").first().click();
	await check("/ats-checker");
	await expect(page.locator("html")).toHaveAttribute("data-spa", "ready");
	await page.goBack();
	await check("/");
	await page.locator('a[href="/dashboard"]').first().click();
	await expect(page).toHaveURL(/\/auth\//);
	await expect(
		page.locator('head link[rel="canonical"],head meta[property="og:url"],head script[type="application/ld+json"]'),
	).toHaveCount(0);
});

test("Chinese homepage explains template choices and links to local tools before hydration", async ({ page }) => {
	await page.route("**/*", (route) =>
		route.request().resourceType() === "document" ? route.continue() : route.abort(),
	);
	await page.goto("/?locale=zh-CN");
	await expect(page.locator("h1")).toHaveText("免费在线制作个人简历");
	await expect(page).toHaveTitle(/在线简历制作.*模板/);
	const guide = page.locator("#guide");
	for (const name of ["Kakuna", "Lapras", "Azurill", "虚构示例"]) await expect(guide).toContainText(name);
	for (const url of ["/ats-checker", "/privacy", "/dashboard"])
		await expect(guide.locator(`a[href="${url}"]`).first()).toBeVisible();
	await expect(page.locator("body")).not.toContainText("rxresu.me");
	await expect(page.locator('a[href*="rxresu.me"],a[href*="discord.gg"],a[href*="github.com/sponsors"]')).toHaveCount(
		0,
	);
	await expect(page.locator("footer")).toContainText("Reactive Resume");
});

test("privacy notice distinguishes local checks, imports, feedback and deletion without scripts", async ({ page }) => {
	await page.route("**/*", (route) =>
		route.request().resourceType() === "document" ? route.continue() : route.abort(),
	);
	for (const locale of ["zh-CN", "en-US"]) {
		const chinese = locale === "zh-CN";
		await page.goto("/privacy?locale=" + locale);
		const main = page.locator("main");
		const body = await main.innerText();
		for (const phrase of [
			"IndexedDB",
			"PDF",
			"delete",
			"support@afeiii.com",
			...(chinese
				? [
						"职位描述",
						"自动导入",
						"站点数据",
						"30 分钟",
						"清除待导入文件",
						"反馈",
						"移至垃圾箱",
						"立即删除",
						"30 天",
						"删除账户",
					]
				: ["30 minutes", "job description", "feedback", "Trash", "30 days", "Delete account"]),
		])
			expect(body).toContain(phrase);
		expect(body).not.toContain(chinese ? "Website analytics" : "访问统计");
		await expect(main.locator('a[href="/ats-checker"]')).toHaveCount(1);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /ATS/);
	}
});

const pendingFiles = (page: import("@playwright/test").Page) =>
	page.evaluate(async () => {
		const db = await new Promise<IDBDatabase>((resolve) => {
			const q = indexedDB.open("reactive-resume");
			q.onsuccess = () => resolve(q.result);
		});
		try {
			return await new Promise<string[]>((resolve) => {
				const q = db.transaction("pending-import").objectStore("pending-import").getAllKeys();
				q.onsuccess = () => resolve(q.result.map(String).sort());
			});
		} finally {
			db.close();
		}
	});

test("separate PDF callbacks, single-use import and manual cleanup", async ({ page }) => {
	await page.route("**/api/auth/get-session**", (r) => r.fulfill({ contentType: "application/json", body: "null" }));
	const ids: string[] = [];
	for (const name of ["a.pdf", "b.pdf"]) {
		await page.goto("/ats-checker?locale=zh-CN", { waitUntil: "networkidle" });
		const buffer = await (await page.request.get("/templates/pdf/onyx.pdf")).body();
		await page.locator("input[type=file]").first().setInputFiles({ name, mimeType: "application/pdf", buffer });
		await page.getByText("导入简历并编辑", { exact: true }).first().click();
		await page.waitForURL("**/auth/register?**");
		const target = new URL(page.url()).searchParams.get("callbackURL");
		if (!target) throw new Error("Missing callback");
		const id = new URL(target, page.url()).searchParams.get("import");
		if (!id) throw new Error("Missing import ID");
		ids.push(id);
	}
	expect(ids[0]).not.toBe(ids[1]);
	expect(await pendingFiles(page)).toEqual([...ids].sort());
	const names = await page.evaluate(async (keys) => {
		const db = await new Promise<IDBDatabase>((resolve) => {
			const q = indexedDB.open("reactive-resume");
			q.onsuccess = () => resolve(q.result);
		});
		try {
			return await Promise.all(
				keys.map(
					(key) =>
						new Promise<string>((resolve, reject) => {
							const q = db.transaction("pending-import").objectStore("pending-import").get(key);
							q.onsuccess = () => {
								const remaining = q.result.expiresAt - Date.now();
								if (remaining <= 29 * 60_000 || remaining > 30 * 60_000) reject(new Error("Unexpected expiry"));
								else resolve(q.result.file.name);
							};
							q.onerror = () => reject(q.error);
						}),
				),
			);
		} finally {
			db.close();
		}
	}, ids);
	expect(names).toEqual(["a.pdf", "b.pdf"]);
	// Simulate a login callback, with all account writes blocked.
	await page.route("**/api/auth/get-session**", (r) =>
		r.fulfill({
			json: {
				user: { id: "test", name: "Example", email: "test@example.com" },
				session: { id: "test", userId: "test" },
			},
		}),
	);
	await page.route("**/api/rpc/**", (r) => (r.request().url().includes("flags") ? r.continue() : r.abort()));
	await page.goto("/ats-checker?import=" + ids[0], { waitUntil: "networkidle" });
	await expect.poll(() => pendingFiles(page)).toEqual([ids[1]]);
	await page.goto("/ats-checker?import=" + ids[0], { waitUntil: "networkidle" });
	await expect(page.getByRole("status").filter({ hasText: "暂存文件已过期" })).toBeVisible();
	expect(await pendingFiles(page)).toEqual([ids[1]]);
	await page.goto("/ats-checker", { waitUntil: "networkidle" });
	await page.getByText("清除待导入文件", { exact: true }).click();
	await expect.poll(() => pendingFiles(page)).toEqual([]);
});

test("removes expired imports and old unscoped files on entry", async ({ page }) => {
	await page.route("**/api/auth/get-session**", (r) => r.fulfill({ contentType: "application/json", body: "null" }));
	await page.goto("/privacy?locale=zh-CN");
	await page.evaluate(
		() =>
			new Promise<void>((resolve) => {
				const q = indexedDB.open("reactive-resume", 1);
				q.onupgradeneeded = () => q.result.createObjectStore("pending-import");
				q.onsuccess = () => {
					const tx = q.result.transaction("pending-import", "readwrite");
					const store = tx.objectStore("pending-import");
					const file = new File(["sample"], "test.pdf");
					store.put(file, "ats-checker");
					store.put({ file, expiresAt: Date.now() - 1 }, crypto.randomUUID());
					tx.oncomplete = () => {
						q.result.close();
						resolve();
					};
				};
			}),
	);
	await page.goto("/ats-checker", { waitUntil: "networkidle" });
	await expect.poll(() => pendingFiles(page)).toEqual([]);
});

test("Chinese samples reproduce the published scores and keyword counts", async ({ page }) => {
	await page.route("**/api/auth/get-session**", (r) => r.fulfill({ contentType: "application/json", body: "null" }));
	await page.goto("/ats-checker?locale=zh-CN", { waitUntil: "networkidle" });
	for (const [i, label] of ["检测文字版示例", "检测图片版示例"].entries()) {
		const cells = await page.locator("article tbody tr").nth(i).locator("td").allTextContents();
		await page.locator("textarea").fill("要求熟悉数据分析和用户增长，熟练使用 SQL 和 Python");
		await page.getByText(label, { exact: true }).click({ timeout: 4000 });
		await expect(page.locator("aside .score-ring")).toHaveText(cells[0].split(" ")[0]);
		await expect(page.locator("aside").getByText(cells[1], { exact: true })).toBeVisible();
		await page.getByText("检查另一个文件", { exact: true }).first().click();
	}
});
