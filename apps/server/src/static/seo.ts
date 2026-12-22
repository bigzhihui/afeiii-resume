import { env } from "@reactive-resume/env/server";
import { templateSchema } from "@reactive-resume/schema/templates";
import { sourceCodeUrl } from "@reactive-resume/utils/brand";
import { getLocaleAlternates } from "@reactive-resume/utils/locale";

type StaticSeoOptions = {
	head?: boolean;
};

function appUrl() {
	return env.APP_URL.replace(/\/+$/, "");
}

function textResponse(body: string, options: StaticSeoOptions = {}) {
	return new Response(options.head ? null : body, {
		headers: { "Content-Type": "text/plain; charset=UTF-8" },
	});
}

export function handleRobots(options?: StaticSeoOptions) {
	const baseUrl = appUrl();
	const body = [
		"User-agent: *",
		"Allow: /",
		"Disallow: /api/rpc",
		"Disallow: /api/auth",
		"Disallow: /mcp",
		"Disallow: /.well-known",
		"",
		`Sitemap: ${baseUrl}/sitemap.xml`,
		"",
	].join("\n");

	return textResponse(body, options);
}

// The indexable pages; everything else is the signed-in app or a public resume, both served noindex.
const sitemapPaths = ["/", "/ats-checker", "/privacy"];

export function handleSitemap(options?: StaticSeoOptions) {
	const baseUrl = appUrl();

	const urls = sitemapPaths
		.filter((path) => path !== "/" || !env.ROOT_RESUME_ID)
		.map((path) => {
			const pageUrl = `${baseUrl}${path}`;
			const alternates = getLocaleAlternates(pageUrl).map(
				({ hreflang, href }) =>
					`    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href.replaceAll("&", "&amp;")}"/>`,
			);
			return ["  <url>", `    <loc>${pageUrl}</loc>`, ...alternates, "  </url>"].join("\n");
		});
	const body = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
		...urls,
		"</urlset>",
		"",
	].join("\n");

	return new Response(options?.head ? null : body, {
		headers: { "Content-Type": "application/xml; charset=UTF-8" },
	});
}

export function handleLlms(options?: StaticSeoOptions) {
	const baseUrl = appUrl();
	const body = [
		"# 十三月简历",
		"",
		"> 在线制作中文简历，检查 PDF 的文字提取顺序，并对照职位描述核对关键词。",
		"",
		`- [在线简历制作](${baseUrl}/)：从 ${templateSchema.options.length} 款模板中选择版式，登录后可保存简历并导出 PDF 或 Word。`,
		`- [ATS 简历检查器](${baseUrl}/ats-checker)：仅检测时，PDF 和职位描述在浏览器中处理。选择导入后，解析出的简历数据会保存到账号。`,
		`- [隐私说明](${baseUrl}/privacy)：了解待导入文件暂存、公开页面访问统计、反馈和数据删除方式。`,
		"",
		`本站基于 Reactive Resume 开发，遵循 MIT 许可证。[项目源码](${sourceCodeUrl})`,
		"",
	].join("\n");

	return textResponse(body, options);
}
