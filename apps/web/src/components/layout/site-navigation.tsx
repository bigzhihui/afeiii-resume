import { useLingui } from "@lingui/react";
import links from "@/lib/afeiii-links.json";

export function SiteNavigation({ path }: { path: "/" | "/ats-checker" | "/privacy" }) {
	const { i18n } = useLingui();
	const zh = i18n.locale === "zh-CN";
	const guides = zh ? links.guides.filter((guide) => guide.path === path) : [];

	return (
		<div className="mx-auto max-w-[1440px] px-5 pt-8 font-ui text-sm md:px-12">
			{guides.map((guide) => (
				<a
					key={guide.href}
					href={guide.href}
					target="_blank"
					rel="noopener noreferrer"
					className="mb-5 block w-fit text-accent-text underline underline-offset-4"
				>
					{guide.label}
				</a>
			))}
			<nav
				aria-label={zh ? "十三月工具导航" : links.navigation.portal.en}
				className="flex flex-wrap gap-x-6 gap-y-3 text-ink-3"
			>
				{Object.entries(links.navigation).map(([id, site]) => {
					const current = id === "resume";
					const href = current ? (path === "/" ? "#top" : "/") : zh ? site.href : site.home;
					return (
						<a
							key={id}
							href={href}
							target={current ? undefined : "_blank"}
							rel={current ? undefined : "noopener noreferrer"}
							className="hover:text-accent-text"
						>
							{zh ? site.name : site.en}
						</a>
					);
				})}
			</nav>
		</div>
	);
}
