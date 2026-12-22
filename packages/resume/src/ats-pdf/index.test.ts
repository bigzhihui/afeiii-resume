import { describe, expect, it } from "vitest";
import { buildResumeSemantics } from "./analyze/semantics";
import { PDF_ATS_RULE_CODES } from "./catalog";
import { buildExtractedDocument } from "./extract";
import { analyzePdfResume } from "./index";
import { matchJobDescription } from "./jd/match";
import { healthyResume, makeRawExtraction } from "./test-fixtures";

const NOW = new Date("2024-06-15T00:00:00Z");

describe("analyzePdfResume", () => {
	it("extracts contact fields without reading summary fragments or years as contacts", () => {
		const raw = makeRawExtraction({
			lines: [
				{ text: "Ada Lovelace", size: 20 },
				"ada@example.com",
				"+1 (555) 291-4756",
				"Experienced developer creates tools, Leading teams across global projects",
				"San Francisco, CA",
				"2022",
				"2022",
				"2020 - 2024",
			],
		});
		const { contact } = buildResumeSemantics(raw, buildExtractedDocument(raw), { now: NOW });
		expect(contact.phones).toEqual(["+1 (555) 291-4756"]);
		expect(contact.locationLine).toBe("San Francisco, CA");
	});

	it("scores a clean single-column resume at the top of the range", () => {
		const report = analyzePdfResume(healthyResume(), { now: NOW });

		expect(report.score).toBe(100);
		expect(report.findings).toEqual([]);
		expect(report.cappedBy).toEqual([]);
	});

	it("separates unscored tips from scored findings", () => {
		const report = analyzePdfResume(healthyResume({ file: { sizeBytes: 1_500_000 } }), { now: NOW });

		expect(report.tips.map((tip) => tip.code)).toContain("LARGE_FILE_SIZE");
		expect(report.findings.map((finding) => finding.code)).not.toContain("LARGE_FILE_SIZE");
		expect(report.findings.every((finding) => finding.severity !== "tip")).toBe(true);
	});

	it("attaches evidence a reader can check against the file", () => {
		const report = analyzePdfResume(
			makeRawExtraction({
				lines: ["Ada Lovelace analytical engineer at the engines", { text: "ada@example.com", y: 4 }],
			}),
			{ now: NOW },
		);

		const marginFinding = report.findings.find((finding) => finding.code === "TEXT_IN_MARGIN_ZONE");
		expect(marginFinding?.evidence?.snippet).toBe("ada@example.com");
		expect(marginFinding?.evidence?.page).toBe(1);
	});

	it("keeps job-description coverage out of the score", () => {
		const jobDescription = "Requirements\n- Strong Kubernetes and Terraform experience";

		const withJd = analyzePdfResume(healthyResume(), { now: NOW, jobDescription });
		const withoutJd = analyzePdfResume(healthyResume(), { now: NOW });

		expect(withJd.score).toBe(withoutJd.score);
		expect(withJd.jd?.missingTerms).toContain("kubernetes");
		expect(withoutJd.jd).toBeNull();
	});

	it("keeps going when a page is malformed rather than failing the whole report", () => {
		const broken = makeRawExtraction({ lines: ["Ada Lovelace analytical engineer at the engines"] });
		// A page the reader described with nonsense geometry.
		const mutated = {
			...broken,
			pages: broken.pages.map((page) => ({ ...page, width: Number.NaN, height: Number.NaN })),
		};

		const report = analyzePdfResume(mutated, { now: NOW });

		expect(Number.isInteger(report.score)).toBe(true);
		expect(report.checks).toHaveLength(PDF_ATS_RULE_CODES.length);
	});
});

describe("Chinese PDF resumes", () => {
	const raw = makeRawExtraction({
		metadata: { language: null },
		lines: ["林晓", "教育背景", "2020年9月—2022年6月", "工作经历", "2022年9月—至今", "专业技能", "数据分析、SQL"],
	});
	const semantics = buildResumeSemantics(raw, buildExtractedDocument(raw), { now: NOW });
	it("parses date ranges once and retains the original text", () => {
		expect(semantics.dates).toMatchObject([
			{ raw: "2020年9月—2022年6月", parsed: true, startYear: 2020, endYear: 2022 },
			{ raw: "2022年9月—至今", parsed: true, ongoing: true },
		]);
	});
	it("checks Chinese headings without requiring English metadata", () => {
		expect(semantics.sectionTypes).toEqual(["education", "experience", "skills"]);
		expect(analyzePdfResume(raw).checks).toContainEqual(
			expect.objectContaining({ code: "NO_EXPERIENCE_SECTION", status: "pass" }),
		);
	});
	it("compares individual skills across a mixed-language posting", () => {
		const report = matchJobDescription({
			jobDescription: "要求熟悉数据分析和用户增长，熟练使用 SQL 和 Python。",
			resumeText: "负责用户增长和数据分析，使用 SQL 和 Python。",
		});
		expect([...report.matchedTerms].sort()).toEqual(["python", "sql", "数据分析", "用户增长"]);
		expect(report.missingTerms).toEqual([]);
	});
});

it("counts unspaced Chinese words and avoids the English capitalization rule", () => {
	const doc = makeRawExtraction({
		metadata: { language: "en-US" },
		lines: ["工作经历", "数据分析师 · 示例公司", "负责用户增长和数据分析"],
	});
	expect(buildExtractedDocument(doc).wordCount).toBeGreaterThan(6);
	expect(analyzePdfResume(doc).checks).toContainEqual(
		expect.objectContaining({ code: "NO_ROLE_LINES", status: "skip" }),
	);
});

it("handles single months and reversed ranges without hiding invalid months", () => {
	const sample = makeRawExtraction({ lines: ["2024年3月", "2023年9月至2022年6月", "2020年13月—2022年1月"] });
	const result = buildResumeSemantics(sample, buildExtractedDocument(sample), { now: NOW });
	expect(result.dates).toMatchObject([{ kind: "single", parsed: true }, { reversed: true }, { parsed: false }]);
});
it("keeps missing technical skills and ignores list separators", () => {
	const result = matchJobDescription({
		jobDescription: "数据分析、用户增长、SQL、Python",
		resumeText: "数据分析、用户增长、SQL",
	});
	expect(result.missingTerms).toEqual(["python"]);
});

it("recognizes Chinese names without treating section titles as names", () => {
	for (const name of ["张三", "王小明", "欧阳小雨", "工作经历", "教育背景", "专业技能", "个人简历", "项目经验"]) {
		const raw = makeRawExtraction({ lines: [name, "lin@example.com", "工作经历", "教育背景"] });
		const sem = buildResumeSemantics(raw, buildExtractedDocument(raw), { now: NOW });
		expect(sem.contact.nameLine, name).toBe(["张三", "王小明", "欧阳小雨"].includes(name) ? name : null);
	}
});
it.each(["2022年9月至现在", "2022.09-至今", "2022.09-2024.06", "2022年9月～2024年6月"])(
	"reads %s as one full range",
	(raw) => {
		const doc = makeRawExtraction({ lines: [raw] });
		expect(buildResumeSemantics(doc, buildExtractedDocument(doc), { now: NOW }).dates).toMatchObject([
			{ raw, parsed: true, startYear: 2022, ongoing: !raw.includes("2024") },
		]);
	},
);
it("separates mixed skills from Chinese verbs", () => {
	const r = matchJobDescription({
		jobDescription: "要求熟悉Vue3和HTML5开发，熟练使用Python进行数据分析",
		resumeText: "Vue3、HTML5、Python、数据分析",
	});
	expect(r.missingTerms).toEqual([]);
	expect(r.matchedTerms).toHaveLength(4);
});
