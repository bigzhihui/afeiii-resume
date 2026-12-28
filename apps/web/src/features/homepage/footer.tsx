import type { ReactNode } from "react";
import { t } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import { Trans } from "@lingui/react/macro";
import { Link } from "@tanstack/react-router";
import { appName, sourceCodeUrl, supportEmail, feedbackUrl } from "@reactive-resume/utils/brand";
import { cn } from "@reactive-resume/utils/style";
import { SCENE } from "./scroll";
import { labelClass } from "./ui";
import { SiteNavigation } from "@/components/layout/site-navigation";
import links from "@/lib/afeiii-links.json";

const licenseUrl = sourceCodeUrl.replace("/tree/", "/blob/") + "/LICENSE";
const linkClass = "text-ink transition-colors hover:text-accent-text";

type FooterLink = { label: string; href: string } | { label: string; to: "/ats-checker" | "/dashboard" };

const getColumns = (locale: string): { id: string; title: string; links: FooterLink[] }[] => [
	{
		id: "product",
		title: t`Product`,
		links: [
			{ label: t`Templates`, href: locale === "zh-CN" ? "#guide" : "#design" },
			{ label: t`Features`, href: "#write" },
			{ label: t`ATS checker`, to: "/ats-checker" },
			{ label: t`Get started`, to: "/dashboard" },
		],
	},
	{
		id: "resources",
		title: t`Resources`,
		links: [
			{ label: t`Questions`, href: "#faq" },
			{ label: t`Source code`, href: sourceCodeUrl },
		],
	},
	{
		id: "community",
		title: t`Support`,
		links: [
			{ label: supportEmail, href: `mailto:${supportEmail}` },
			{ label: t`Report an issue`, href: feedbackUrl },
		],
	},
	{
		id: "legal",
		title: t`Legal`,
		links: [
			{ label: t`Privacy policy`, href: links.privacy },
			{ label: t`MIT License`, href: licenseUrl },
		],
	},
];

function FooterLinkItem({ link }: { link: FooterLink }): ReactNode {
	if ("to" in link) {
		return (
			<Link to={link.to} className={linkClass}>
				{link.label}
			</Link>
		);
	}
	return (
		<a href={link.href} className={linkClass}>
			{link.label}
		</a>
	);
}

/** 13 Footer, ending on the wordmark rising into view, cropped by the page's edge. */
export function LandingFooter() {
	const { i18n } = useLingui();
	return (
		<footer data-scene={SCENE.footer} className="relative overflow-hidden border-t border-line">
			<SiteNavigation path="/" />
			<div className="mx-auto grid max-w-[1440px] grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-x-8 gap-y-10 px-(--gutter) pt-16">
				<div className="col-span-2 flex min-w-0 flex-col gap-3.5">
					<img
						loading="lazy"
						src="/logo/light.svg"
						alt={appName}
						width={140}
						height={140}
						className="-ms-[18px] -mt-[22px] -mb-[18px] size-[140px] dark:hidden"
					/>
					<img
						loading="lazy"
						src="/logo/dark.svg"
						alt={appName}
						width={140}
						height={140}
						className="-ms-[18px] -mt-[22px] -mb-[18px] hidden size-[140px] dark:block"
					/>
					<div className="flex flex-col gap-1 font-ui text-[13px] leading-normal text-ink-3">
						<p>{t`This website is based on Reactive Resume, an open-source project by Amruth Pillai and its contributors, licensed under the MIT License.`}</p>
						<p>
							<Trans>
								Licensed under{" "}
								<a
									href={licenseUrl}
									className="text-accent-text underline underline-offset-[3px] transition-colors hover:text-accent-hover"
								>
									MIT
								</a>
							</Trans>
						</p>
						<p>Reactive Resume · v{__APP_VERSION__}</p>
					</div>
				</div>

				{getColumns(i18n.locale).map((column) => (
					<nav
						key={column.id}
						aria-labelledby={`footer-${column.id}`}
						className="flex flex-col gap-2.5 font-ui text-sm"
					>
						<h2 id={`footer-${column.id}`} className={cn(labelClass, "mb-1 text-ink-3")}>
							{column.title}
						</h2>
						<ul className="flex flex-col gap-2.5">
							{column.links.map((link) => (
								<li key={link.label}>
									<FooterLinkItem link={link} />
								</li>
							))}
						</ul>
					</nav>
				))}
			</div>

			{/* It fades in by sliding up out of the mask's faded bottom; an opacity fade would fail contrast checks. */}
			<div aria-hidden="true" className="@container mx-auto mt-14 max-w-[1440px] px-(--gutter)">
				<div className="h-[27cqw] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_35%,transparent_100%)]">
					<div className="font-anybody [transform:translateY(calc((1-clamp(0,(var(--p)-.1)/.8,1))*60%))] pt-[.12em] pb-[.06em] text-[17.5cqw] leading-[.84] font-extrabold tracking-[-.035em] whitespace-nowrap text-ink font-stretch-[78%] select-none [transition:transform_.35s_var(--ease)]">
						<span className="block">十三月</span>
						<span className="block text-accent-text">简历</span>
					</div>
				</div>
			</div>
		</footer>
	);
}
