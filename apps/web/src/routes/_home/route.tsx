import { Trans } from "@lingui/react/macro";
import { createFileRoute, Outlet, useLocation, useMatch } from "@tanstack/react-router";
import { createPortal } from "react-dom";
import { marketingSeo } from "@reactive-resume/utils/marketing";
import { Header } from "./-sections/header";
import { getHomepageMeta, getPrivacyMeta, getAtsCheckerMeta } from "@/libs/seo";

export const Route = createFileRoute("/_home")({
	component: RouteComponent,
});

function RouteComponent() {
	const rootMatch = useMatch({ from: "/_home/", shouldThrow: false });
	const rootMode = rootMatch?.loaderData?.root.status;
	// The homepage ships its own header and skip link; the shared ones are for the other marketing pages.
	const isHomepage = rootMatch !== undefined && (!rootMode || rootMode === "disabled");
	return (
		<>
			{!isHomepage && (
				<a
					href="#main-content"
					className="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-bg focus:px-4 focus:py-2 focus:text-ink focus:shadow-lg focus:ring-2 focus:ring-accent"
				>
					<Trans>Skip to main content</Trans>
				</a>
			)}
			{!rootMatch && <Header />}
			{(isHomepage || !rootMatch) && <MarketingHead />}
			<Outlet />
		</>
	);
}

function MarketingHead() {
	const { locale } = Route.useRouteContext();
	const { pathname, searchStr } = useLocation();
	if (pathname !== "/" && pathname !== "/ats-checker" && pathname !== "/privacy") return null;
	const meta = pathname === "/" ? getHomepageMeta() : pathname === "/privacy" ? getPrivacyMeta() : getAtsCheckerMeta();
	const { url, alternates, properties, names, json } = marketingSeo(
		window.location.origin,
		pathname,
		locale,
		new URLSearchParams(searchStr).get("locale"),
		meta,
	);
	return createPortal(
		<>
			<link rel="canonical" href={url} />
			{alternates.map(({ href, hreflang }) => (
				<link key={hreflang} rel="alternate" hrefLang={hreflang} href={href} />
			))}
			{Object.entries(properties).map(([property, content]) => (
				<meta key={property} property={property} content={content} />
			))}
			{Object.entries(names).map(([name, content]) => (
				<meta key={name} name={name} content={content} />
			))}
			<script type="application/ld+json">{json}</script>
		</>,
		document.head,
	);
}
