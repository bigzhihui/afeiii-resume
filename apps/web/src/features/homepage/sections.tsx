import { t } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import { Trans } from "@lingui/react/macro";
import { useEffect, useState } from "react";
import { templateSchema } from "@reactive-resume/schema/templates";
import { Icon } from "@reactive-resume/ui/components/icon";
import { localeSchema } from "@reactive-resume/utils/locale";
import { cn } from "@reactive-resume/utils/style";
import { prefersReducedMotion, SCENE, useLanding } from "./scroll";
import { CtaLink, Doodle, labelClass } from "./ui";
import { templates } from "@/dialogs/resume/template/data";

const examples = [
	{
		template: templates.kakuna,
		role: "应届生 · 实习申请",
		text: "单栏布局紧凑，适合把教育经历和两个重点项目放在前面。没有正式工作经历，可以写一次课程设计，交代你负责的部分、交付物和验收方法。",
	},
	{
		template: templates.lapras,
		role: "程序员 · 社会招聘",
		text: "单栏给项目描述留出完整行宽。先写最近一份工作，在对应项目里说明技术选型和结果。岗位要求 SQL 时，用一条查询优化经历说明你怎么用它。",
	},
	{
		template: templates.azurill,
		role: "设计 · 产品运营",
		text: "左栏放工具、语言和作品集链接，主栏按时间写项目。投递前检查两栏的文字提取顺序。如果技能混进了项目描述，换成单栏再试。",
	},
];

export function ResumeGuide() {
	const { i18n } = useLingui();
	if (i18n.locale !== "zh-CN") return null;
	return (
		<section
			id="guide"
			data-scene={SCENE.guide}
			aria-labelledby="guide-title"
			className="relative mx-auto max-w-[1200px] scroll-mt-20 border-t border-line px-(--gutter) py-20 font-ui text-base leading-8 text-ink-2"
		>
			<h2 id="guide-title" className="text-3xl font-semibold text-balance text-ink sm:text-4xl">
				简历模板怎么选？先看这三份完整样例
			</h2>
			<p className="mt-5 max-w-[44em]">
				编辑器里有 {templateSchema.options.length} 款模板。点击下方缩略图，在新窗口打开英文示例 PDF，无需登录。
				除了看第一页，也留意一段经历跨页时，下一页能不能看出它属于哪家公司。
			</p>
			<ul className="mt-6 grid gap-8 md:grid-cols-3">
				{examples.map(({ template, role, text }) => (
					<li key={template.name}>
						<a
							href={"/templates/pdf/" + template.name.toLowerCase() + ".pdf"}
							target="_blank"
							rel="noopener noreferrer"
							className="group block"
						>
							<div className="flex justify-center rounded-xl border border-line bg-raised p-5">
								<img
									loading="lazy"
									src={template.imageUrl}
									alt={template.name + " 简历模板 PDF 预览（新窗口）"}
									className="h-56 max-w-full object-contain shadow-paper"
								/>
							</div>
							<h3 className="mt-4 text-lg font-semibold text-ink group-hover:text-accent-text">
								{template.name} · {role}
							</h3>
						</a>
						<p className="mt-2">{text}</p>
					</li>
				))}
			</ul>
			<div className="mt-10 max-w-[44em]">
				<h3 className="text-2xl font-semibold text-ink">看中了模板，怎么换成自己的内容？</h3>
				<p className="mt-3">
					记下模板名，登录后进入
					<a href="/dashboard" className="text-accent-text underline underline-offset-4">
						简历工作台
					</a>
					。第一次使用可以选“新建空白简历”，也可以选“使用示例简历”先看排版。打开编辑器后，在“模板”里选同名版式。
				</p>
				<p className="mt-3">
					用自己的姓名、联系方式和经历替换示例，删除没用到的栏目。导出后重新打开文件，核对邮箱、分页和最后一行。
				</p>
			</div>
			<div className="mt-14 grid gap-10 border-t border-line pt-10 lg:grid-cols-2">
				<div>
					<h3 className="text-2xl font-semibold text-ink">工作经历怎么写得具体？</h3>
					<p className="mt-4">
						以后台开发为例，先想清楚三个问题。哪里慢？你改了什么？用什么方法确认有效？下面是一组虚构示例。
					</p>
					<p className="mt-4 text-sm font-semibold text-ink-3">修改前</p>
					<p>负责公司后台系统开发和日常维护。</p>
					<p className="mt-4 text-sm font-semibold text-accent-text">修改后</p>
					<blockquote className="mt-1 border-s-2 border-accent ps-4 text-ink">
						排查订单列表加载慢的问题，合并逐条查询并补充组合索引。在相同数据量和筛选条件下，列表平均加载时间从 2.3
						秒降到 0.8 秒。
					</blockquote>
					<p className="mt-4">
						没有可靠的统计数据，也可以写清交付结果。例如，给客服增加按订单号批量查询的入口，替代原来逐单复制粘贴的操作。只写你能在面试中解释的细节。
					</p>
				</div>
				<div>
					<h3 className="text-2xl font-semibold text-ink">投递前，打开导出的文件看一遍</h3>
					<h4 className="mt-4 font-semibold text-ink">一页放不下怎么办？</h4>
					<p>
						如果第二页只有几行，先删掉重复的技能描述和无关课程。保留两页时，把最近的岗位和代表项目放在第一页，避免标题留在页尾、内容跑到下一页。
					</p>
					<h4 className="mt-4 font-semibold text-ink">PDF 和 Word 选哪个？</h4>
					<p>
						招聘方有格式要求时按要求提交。想保留版式可以选 PDF，需要对方继续编辑就选
						Word。中英文混排时，检查姓名、邮箱和项目链接是否换行或出现方框。
					</p>
					<h4 className="mt-4 font-semibold text-ink">招聘系统能读到哪些文字？</h4>
					<p>
						用
						<a href="/ats-checker" className="text-accent-text underline underline-offset-4">
							ATS 简历检查器
						</a>
						免登录检查
						PDF。先点“检测文字版示例”看报告，再用自己的文件核对手机号、日期和段落顺序。基础检查在浏览器中完成，分数只反映可读性。
					</p>
					<p className="mt-4">
						在线编辑的简历会保存在账号下。分享链接前请核对公开范围，详见
						<a href="/privacy" className="text-accent-text underline underline-offset-4">
							隐私说明
						</a>
						。
					</p>
				</div>
			</div>
		</section>
	);
}

/** The word for "résumé" in sixteen languages, each in its own script and direction, whatever the page's locale. */
const words = [
	{ word: "Résumé", language: "Français", lang: "fr" },
	{ word: "Lebenslauf", language: "Deutsch", lang: "de" },
	{ word: "Currículum", language: "Español", lang: "es" },
	{ word: "履歴書", language: "日本語", lang: "ja" },
	{ word: "Życiorys", language: "Polski", lang: "pl" },
	{ word: "السيرة الذاتية", language: "العربية", lang: "ar", dir: "rtl" },
	{ word: "Currículo", language: "Português", lang: "pt" },
	{ word: "简历", language: "中文", lang: "zh" },
	{ word: "Özgeçmiş", language: "Türkçe", lang: "tr" },
	{ word: "Резюме", language: "Русский", lang: "ru" },
	{ word: "이력서", language: "한국어", lang: "ko" },
	{ word: "קורות חיים", language: "עברית", lang: "he", dir: "rtl" },
	{ word: "Životopis", language: "Čeština", lang: "cs" },
	{ word: "Βιογραφικό", language: "Ελληνικά", lang: "el" },
	{ word: "बायोडाटा", language: "हिन्दी", lang: "hi" },
	{ word: "Curriculum", language: "Italiano", lang: "it" },
];

/** 09 Languages. The word turns over every 1.9s while the section is near; it can be paused. */
export function Languages() {
	const { i18n } = useLingui();
	const languageCount = i18n.number(localeSchema.options.length - 1);
	const near = useLanding((state) => state.activeScene >= SCENE.guide && state.activeScene <= SCENE.faq);
	const reducedMotion = useLanding((state) => state.reducedMotion);
	const [index, setIndex] = useState(0);
	const [paused, setPaused] = useState(false);
	const current = words[index % words.length] ?? words[0];
	const previous = words[(index - 1) % words.length];

	useEffect(() => {
		if (!near || paused || prefersReducedMotion()) return;
		const timer = window.setInterval(() => setIndex((value) => value + 1), 1900);
		return () => window.clearInterval(timer);
	}, [near, paused, reducedMotion]);

	return (
		<section
			data-scene={SCENE.languages}
			aria-labelledby="languages-title"
			className="relative flex flex-col items-center gap-[22px] overflow-hidden px-(--gutter) py-[14vh] text-center"
		>
			<Doodle
				name="globe"
				wipe="clamp(0, (var(--p) - .25) / .2, 1)"
				className="start-[6vw] top-[10vh] w-[11vw] translate-y-[calc(var(--p)*-40px)] rotate-[-6deg] max-[900px]:hidden"
			/>
			<h2 id="languages-title" className={cn(labelClass, "text-ink-3")}>
				{t`Speaks your language`}
			</h2>
			<div
				aria-hidden="true"
				className="font-anybody h-[1.25em] w-full overflow-hidden text-[clamp(48px,7.5vw,140px)] leading-[1.25] font-light tracking-[-.03em] text-ink"
			>
				<div
					key={index}
					className={cn(index > 0 && "motion-safe:animate-language-turn [transform:translateY(-1.25em)]")}
				>
					{previous && (
						<div lang={previous.lang} dir={previous.dir} className="h-[1.25em] whitespace-nowrap">
							{previous.word}
						</div>
					)}
					<div lang={current?.lang} dir={current?.dir} className="h-[1.25em] whitespace-nowrap">
						{current?.word}
					</div>
				</div>
			</div>
			<div className="flex items-center gap-2">
				<span
					lang={current?.lang}
					className="font-martian text-[12px] leading-[1.4] font-medium tracking-[.1em] text-accent-text"
				>
					{current?.language}
				</span>
				<button
					type="button"
					onClick={() => setPaused((value) => !value)}
					aria-label={paused ? t`Play the list of languages` : t`Pause the list of languages`}
					className="grid size-6 place-items-center rounded-full text-ink-3 transition-colors hover:bg-hover hover:text-ink motion-reduce:hidden"
				>
					<Icon name={paused ? "play" : "pause"} size={16} filled />
				</button>
			</div>
			<p className="mt-3 max-w-[30em] font-display text-[clamp(17px,1.4vw,21px)] leading-normal text-pretty text-ink-2">
				{t`Translated into ${languageCount} languages. Help translate it into yours.`}
			</p>
		</section>
	);
}

/**
 * 12 Closing call to action. The story hands over: Alex's Fieldnote card rests at Interview on the board Tailor
 * started, and an empty card waits under Saved for the reader's own.
 */
export function Closing() {
	const stages = [
		{ label: t`Saved`, dot: "bg-stage-saved" },
		{ label: t`Applied`, dot: "bg-stage-applied" },
		{ label: t`Interview`, dot: "bg-stage-interview" },
		{ label: t`Offer`, dot: "bg-stage-offer" },
	];

	return (
		<section
			aria-labelledby="closing-title"
			className="relative mx-auto flex max-w-[1440px] flex-col items-center gap-7 border-t border-line px-(--gutter) pt-[16vh] pb-[18vh] text-center"
		>
			<div
				aria-hidden="true"
				className="mb-4 w-[min(100%,560px)] rounded-[14px] border border-dashed border-line-2 px-3.5 py-3"
			>
				<div className="font-martian grid grid-cols-4 gap-2 text-[10px] leading-none font-medium tracking-[.06em] text-ink-3 uppercase">
					{stages.map((stage) => (
						<span key={stage.label} className="flex min-w-0 items-center gap-[5px]">
							<span className={cn("size-[7px] shrink-0 rounded-full", stage.dot)} />
							{stage.label}
						</span>
					))}
				</div>
				<div className="mt-2.5 grid grid-cols-4 gap-2 text-start">
					<span className="flex h-11 items-center justify-center rounded-[9px] border-[1.5px] border-dashed border-accent font-display text-[15px] text-accent-text italic">
						{t`Yours`}
					</span>
					<span className="col-start-3 flex h-11 min-w-0 flex-col justify-center rounded-[9px] border border-line bg-raised px-2 font-ui text-[11.5px] leading-[1.2] font-semibold text-ink shadow-e2">
						{t`Fieldnote`}
						<span className="truncate text-[10.5px] font-normal text-ink-3">{t`Interview done`}</span>
					</span>
				</div>
			</div>
			<span className={cn(labelClass, "text-ink-3")}>{t`Your turn`}</span>
			<h2
				id="closing-title"
				className="font-anybody text-[clamp(48px,6vw,108px)] leading-none font-light tracking-[-.03em] text-balance text-ink"
			>
				<Trans>
					Put it all on <em className="font-display font-normal text-accent-text italic">one page.</em>
				</Trans>
			</h2>
			<p className="max-w-[28em] font-display text-[clamp(17px,1.4vw,21px)] leading-normal text-pretty text-ink-2">
				{t`Start from scratch or import what you have. It takes a few minutes, and you can come back to it anytime.`}
			</p>
			<CtaLink size="closing" />
		</section>
	);
}
