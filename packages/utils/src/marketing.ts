import type { Locale } from "./locale";
import { appName, repositoryUrl, sourceCodeUrl, supportEmail } from "./brand";
import { getLocaleAlternates, localizedUrl, shouldNoindexLocale } from "./locale";

/** JSON for an inline `application/ld+json` script, escaped so no string in it can close the script early. */
export const serializeJsonLd = (data: Record<string, unknown>) =>
	JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (character) => {
		switch (character) {
			case "<":
				return "\\u003C";
			case ">":
				return "\\u003E";
			case "&":
				return "\\u0026";
			case "\u2028":
				return "\\u2028";
			case "\u2029":
				return "\\u2029";
			default:
				return character;
		}
	});

export function marketingSeo(
	origin: string,
	path: string,
	locale: Locale,
	requested: unknown,
	{ title, description }: { title: string; description: string },
) {
	const noindex = shouldNoindexLocale(requested);
	const url = localizedUrl(new URL(path, origin).href, noindex ? locale : undefined);
	const image = origin + (path === "/ats-checker" ? "/opengraph/ats-checker.png" : "/opengraph/banner.jpg");
	const publisher = { "@id": origin + "/#organization" };
	const site = { "@type": "WebSite", "@id": origin + "/#website", name: appName, url: origin + "/", publisher };
	const page = { name: title, description, url, inLanguage: locale, isPartOf: { "@id": site["@id"] }, publisher };
	const structuredData = {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Organization",
				...publisher,
				name: appName,
				url: origin + "/",
				contactPoint: { "@type": "ContactPoint", contactType: "support", email: supportEmail },
				logo: { "@type": "ImageObject", url: origin + "/pwa-512x512.png", width: 512, height: 512 },
				sameAs: [repositoryUrl],
			},
			site,
			path === "/privacy"
				? { "@type": "WebPage", ...page }
				: {
						"@type": "WebApplication",
						...page,
						applicationCategory: "BusinessApplication",
						operatingSystem: "Web",
						isAccessibleForFree: true,
						offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
						...(path === "/"
							? { codeRepository: sourceCodeUrl, license: sourceCodeUrl.replace("/tree/", "/blob/") + "/LICENSE" }
							: {}),
					},
		],
	};
	const properties = {
		"og:type": "website",
		"og:site_name": appName,
		"og:locale": locale.replace("-", "_"),
		"og:title": title,
		"og:description": description,
		"og:url": url,
		"og:image": image,
	};
	const names: Record<string, string> = {
		"twitter:card": "summary_large_image",
		"twitter:title": title,
		"twitter:description": description,
		"twitter:image": image,
	};
	if (noindex) names.robots = "noindex, follow";
	return {
		url,
		alternates: noindex ? [] : getLocaleAlternates(url),
		properties,
		names,
		json: serializeJsonLd(structuredData),
	};
}
