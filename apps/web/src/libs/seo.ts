import { t } from "@lingui/core/macro";
import { appName } from "@reactive-resume/utils/brand";

export { serializeJsonLd } from "@reactive-resume/utils/marketing";
export const createNoindexFollowMeta = () => ({ name: "robots", content: "noindex, follow" });

/** The homepage's title and description in the active locale. The prerendered page and the route share them. */
export const getHomepageMeta = () => ({
	title: `${appName} — ${t`A free and open-source resume builder`}`,
	description: t`Free, open-source resume builder. Create, update, and share your resume, with PDF and Word downloads, no ads and no paywall.`,
});

/** The ATS checker's title and description in the active locale. The prerendered page and the route share them. */
export const getAtsCheckerMeta = () => ({
	title: `${t`Free ATS resume checker`} — ${appName}`,
	// Keep under ~120 characters so Google's mobile SERP snippet is not truncated at 3 lines.
	description: t`Check whether software can read your resume PDF. Runs entirely in your browser, so your file is never uploaded.`,
});

/** Shared by the privacy route and its static HTML, in the active locale. */
export const getPrivacyMeta = () => ({
	title: `${t({ id: "privacy.title", message: "Privacy Policy" })} - ${appName}`,
	description: t({
		id: "privacy.overview",
		message:
			"ATS checks run in your browser. Importing a resume saves its contents to your account. Learn how to clear pending files, manage feedback and delete your data.",
	}),
});
