import { useLingui } from "@lingui/react";
import { AtsChecker } from "./checker";
import { SiteNavigation } from "@/components/layout/site-navigation";
import links from "@/lib/afeiii-links.json";

type AtsCheckerPageProps = { signedIn: boolean; importPending: string | undefined };

/**
 * The /ats-checker page, which the build also prerenders (features/homepage/prerender.tsx). The checker's first screen
 * is light, and PDF.js and the analysis engine load only once a file is chosen, so it renders without a loading state.
 */
export function AtsCheckerPage({ signedIn, importPending }: AtsCheckerPageProps) {
	const { i18n } = useLingui();
	return (
		// The marketing header is fixed and 65px tall, so the page makes room for it.
		<main id="main-content" className="min-h-svh bg-bg pt-20">
			<AtsChecker signedIn={signedIn} importPending={importPending} />
			{i18n.locale === "zh-CN" && <CheckGuide />}
			<footer className="mx-auto max-w-4xl pb-[calc(5rem+env(safe-area-inset-bottom))]">
				<SiteNavigation path="/ats-checker" />
			</footer>
		</main>
	);
}

function CheckGuide() {
	return (
		<article className="mx-auto grid max-w-[640px] gap-9 border-t border-line px-4 pt-10 pb-32 text-base leading-7 text-ink-2 [&_a]:text-accent-text [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_p+p]:mt-3">
			<section>
				<h2>投递前，先看招聘系统能读到什么</h2>
				<p>
					如果网申表自动填错了公司名称，先打开报告里的“提取的文字”，找到最近一份工作。从职位往下读，看看公司、起止日期、项目成果是否连在一起。页面上左右并排的两段话，提取后可能交叉出现。
				</p>
				<p>
					只想检查排版，直接选择 PDF
					即可。要对照岗位关键词，先粘贴招聘信息中的任职要求，再选择文件。换一份职位描述时，点击“检查另一个文件”，替换要求后重新选择简历。
				</p>
			</section>
			<section>
				<h2>同一页中文简历，换个导出方式会怎样？</h2>
				<p>
					我们用一份虚构的数据分析师简历做了对照。内容包括工作经历、项目经验、教育背景和专业技能，日期写作“2022年9月—至今”。先生成一份
					A4 文字版 PDF，再将整页渲染成图片，制成第二份 PDF。下方是两份文件的实测结果。
				</p>
				<table className="my-4 w-full text-left text-sm">
					<thead className="text-ink">
						<tr>
							<th scope="col">文件</th>
							<th scope="col">可读性</th>
							<th scope="col">岗位关键词</th>
						</tr>
					</thead>
					<tbody>
						<tr className="border-y border-line">
							<th scope="row" className="py-3">
								文字版 PDF
							</th>
							<td>99 分</td>
							<td>4/4</td>
						</tr>
						<tr className="border-b border-line">
							<th scope="row" className="py-3">
								纯图片 PDF
							</th>
							<td>10 分</td>
							<td>0/4</td>
						</tr>
					</tbody>
				</table>
				<p>
					想复现表格中的结果，先把这段岗位要求粘贴到上方输入框，再分别点击两个示例按钮。岗位要求是“要求熟悉数据分析和用户增长，熟练使用
					SQL 和
					Python”。图片版看起来仍有这四项技能，文件里却没有可以直接提取的文字。优先从原稿重新导出。如果只有扫描件，可以先做文字识别（OCR），再对照原件核对姓名和数字。
				</p>
				<p>表中分数仅对应这组样本。实际结果还会受字体、版式和导出方式影响。</p>
			</section>
			<section>
				<h2>拿到分数后，先改哪里？</h2>
				<ul className="grid gap-3">
					<li>
						<strong>80–100 分</strong>　文字整体容易识别。再核对手机号、邮箱和作品集链接，尤其留意跨行的邮箱。
					</li>
					<li>
						<strong>50–79 分</strong>　逐项展开报告。双栏内容串行时，试着换成<a href="/#guide">单栏简历模板</a>
						，保留原文重新导出，对比两次提取顺序。
					</li>
					<li>
						<strong>0–49 分</strong>　先试着在 PDF
						里选中一句话，复制到纯文本编辑器。若为空白或乱码，先处理文字层和字体，再修改措辞。
					</li>
				</ul>
				<p className="mt-3">
					中文章节可使用“工作经历”“教育背景”“项目经验”“专业技能”等独立标题。日期尽量统一，如“2020年9月—2022年6月”。英文大小写和部分英文写作规则不适用于中文。
				</p>
			</section>
			<section>
				<h2>关键词没匹配上，需要补进简历吗？</h2>
				<p>
					先核对岗位要求和真实经历。比如岗位写“数据分析”，简历只写“做周报”，如果你确实做过，可以说明用 SQL
					汇总哪些数据、分析了哪个指标、结果如何影响决策。不要为凑匹配率添加没用过的技能。
				</p>
				<p>
					关键词按文字和部分常见别名匹配，中文长句、近义词和缩写可能漏匹配。匹配结果不计入可读性分数，两项都不能预测是否获得面试。
				</p>
			</section>
			<section>
				<h2>检查和导入编辑器有什么区别？</h2>
				<p>
					仅检测时，PDF
					和岗位描述在浏览器中处理。选择导入并编辑后，未登录时文件会暂存在当前浏览器，登录返回后读取并移除暂存文件。暂存有效期为
					30 分钟，过期副本会在下次进入检查器时清理。若中途放弃，可回到本页清除待导入文件。
				</p>
				<p>
					导入时解析出的简历内容会保存到账号。可查看<a href={links.privacy}>隐私说明</a>，或回到
					<a href="/">十三月简历首页</a>新建简历。
				</p>
			</section>
		</article>
	);
}
