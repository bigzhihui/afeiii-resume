import { Trans } from "@lingui/react/macro";
import { SiteNavigation } from "@/components/layout/site-navigation";
import { advertising, portalPrivacy, supportEmail } from "@/lib/afeiii-links.json";

export function PrivacyPage() {
	return (
		<>
			<main id="main-content" className="mx-auto max-w-3xl space-y-8 px-5 pt-32 pb-16 leading-relaxed">
				<header className="space-y-3">
					<h1 className="text-3xl font-semibold">
						<Trans id="privacy.title">Privacy Policy</Trans>
					</h1>
					<p className="text-sm text-ink-3">
						<Trans id="privacy.updated20261228">Updated December 28, 2026</Trans>
					</p>
					<p>
						<Trans id="privacy.overview">
							ATS checks run in your browser. Importing a resume saves its contents to your account. Learn how to clear
							pending files, manage feedback and delete your data.
						</Trans>
					</p>
				</header>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans id="privacy.checks">Checking a PDF and importing it</Trans>
					</h2>
					<p>
						<Trans id="privacy.local">
							The ATS checker reads the PDF and compares the job description in your browser. The check itself does not
							send either to our server or create a resume in your account.
						</Trans>
					</p>
					<p>
						<Trans id="privacy.import">
							If you choose to import and edit, the browser parses the PDF and sends the resulting resume data to the
							server for storage under the signed-in account. If you are already signed in, import starts immediately.
						</Trans>
					</p>
					<p>
						<Trans id="privacy.pending">
							If you are signed out, the original PDF waits in this browser’s site storage (IndexedDB). Returning
							through the sign-in or registration flow reads and removes that temporary copy, then starts the import
							automatically. The copy may already be gone if import fails.
						</Trans>
					</p>
					<p>
						<Trans id="privacy.clear">
							Pending files expire after 30 minutes. We discard expired copies when you next open the checker or return
							to import. Closing a tab alone does not erase them. On shared devices, use Clear pending files in the
							checker or clear site data for resume.afeiii.com. Clearing site data can sign you out but does not delete
							saved resumes.
						</Trans>
					</p>
					<a href="/ats-checker" className="underline">
						<Trans id="privacy.checkerLink">Open the ATS checker</Trans>
					</a>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans>Who operates this service</Trans>
					</h2>
					<p>
						<Trans>
							This service is operated as part of afeiii.com and is based on the open-source Reactive Resume project. It
							is hosted in Oracle Cloud's US West (Phoenix) region.
						</Trans>
					</p>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans>Account and resume data</Trans>
					</h2>
					<p>
						<Trans>
							Your account name, username, email address, password hash, resume content, uploaded images, and saved
							application or cover-letter content are stored on our server and database to provide the features you use.
							Passwords are stored as hashes, not as readable text.
						</Trans>
					</p>
					<p>
						<Trans id="privacy.saved">
							Edits to saved resumes are synced to your account so you can reopen them on another device. Signing out or
							clearing browser history does not remove these records.
						</Trans>
					</p>
					<p>
						<Trans>
							Only include information that you want to use in your resume. Avoid uploading identity documents,
							passwords, or other unnecessary sensitive information.
						</Trans>
					</p>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans>Public sharing and exports</Trans>
					</h2>
					<p>
						<Trans>
							A resume marked public can be viewed by people with its link. Check the visibility setting and any
							password protection before sharing. Copies already downloaded or forwarded by other people cannot be
							recalled by changing visibility or deleting your account.
						</Trans>
					</p>
					<p>
						<Trans id="privacy.share">
							To stop sharing, set the resume to Private in its sharing settings. Check visibility again after restoring
							a resume from Trash.
						</Trans>
					</p>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans id="privacy.feedbackHeading">Feedback and optional usage statistics</Trans>
					</h2>
					<p>
						<Trans id="privacy.feedback">
							When you submit feedback, the form sends the issue category, message, optional contact email, site and
							tool identifiers and a request ID to afeiii.com to investigate and reply. It does not attach your resume.
							Do not paste resume text, passwords or verification codes.
						</Trans>
					</p>
					<p>
						<Trans id="privacy.stats">
							Manage anonymous usage statistics in 隐私偏好 (Privacy settings) or 反馈问题 (Report an issue). Your
							choice applies to this browser on this site. Events contain site, tool, operation ID and stage. We count
							guide clicks, local ATS checks on your own files, export results and download requests. We exclude scores,
							file names, resume text and job descriptions.
						</Trans>
					</p>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans id="privacy.analytics">Public page analytics</Trans>
					</h2>
					<p>
						<Trans id="privacy.analyticsBody">
							Cloudflare Web Analytics loads only if you opt in. It measures visits and performance on the homepage, ATS
							checker and privacy notice without analytics cookies. Account, editor and public resume pages do not load
							it directly. Both panels share one switch for analytics and usage statistics. Both are off by default and
							stay off under DNT or GPC. You can withdraw consent at any time.
						</Trans>
					</p>
					<p>
						<Trans id="privacy.advertising">
							This site does not currently use Google AdSense. Enabling usage statistics does not give consent to
							advertising. Resume content and ATS results are not used for advertising.
						</Trans>
					</p>
					<p>
						<a href={advertising} className="underline">
							<Trans id="privacy.advertisingLink">Advertising, cookies and choices (Chinese)</Trans>
						</a>
					</p>
					<a href={portalPrivacy} className="underline">
						<Trans id="privacy.analyticsLink">Read the main site’s privacy notice</Trans>
					</a>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans>Verification and password-reset emails</Trans>
					</h2>
					<p>
						<Trans>
							We use Resend to send account verification, password-reset, and email-change messages. Resend processes
							the recipient address and the email content, including action links, to deliver these messages. We do not
							send your resume content in these account emails.
						</Trans>
					</p>
					<a
						className="text-primary underline underline-offset-4"
						href="https://resend.com/legal/privacy-policy"
						target="_blank"
						rel="noopener noreferrer"
					>
						<Trans>Resend privacy policy</Trans>
					</a>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans id="privacy.botProtection">Protection against automated abuse</Trans>
					</h2>
					<p>
						<Trans id="privacy.turnstile">
							We use Cloudflare Turnstile on registration and password-reset forms to prevent automated abuse.
							Cloudflare processes technical information such as your IP address and browser characteristics for this
							security check.
						</Trans>
					</p>
					<a
						className="text-primary underline underline-offset-4"
						href="https://www.cloudflare.com/privacypolicy/"
						target="_blank"
						rel="noopener noreferrer"
					>
						<Trans id="privacy.cloudflarePolicy">Cloudflare privacy policy</Trans>
					</a>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans>Cookies, preferences, and service logs</Trans>
					</h2>
					<p>
						<Trans>
							Cookies and browser storage keep you signed in and remember preferences such as language and theme. The
							server and infrastructure providers may process IP addresses, browser information, request times, and
							errors to operate and protect the service.
						</Trans>
					</p>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans>Optional AI and external services</Trans>
					</h2>
					<p>
						<Trans id="privacy.external">
							If you configure and use an AI service, we send the content needed for your request to the selected
							provider. Review its data policy first. External sites have their own privacy policies.
						</Trans>
					</p>
				</section>
				<section className="space-y-3">
					<h2 className="text-xl font-semibold">
						<Trans>Manage your data and contact us</Trans>
					</h2>
					<p>
						<Trans id="privacy.deleteOne">
							In Documents, open the resume menu and choose Move to Trash. Unlock it first if necessary. In Trash,
							choose Restore or Delete now and confirm. Permanent deletion cannot be undone. Items in Trash for more
							than 30 days are eligible for cleanup. Cleanup may happen later.
						</Trans>
					</p>
					<p>
						<Trans id="privacy.deleteAll">
							In Settings → Account → Your data, use Export everything to download a ZIP of documents and applications.
							To delete the account, choose Delete account, type delete and confirm. This permanently removes the
							account and associated records and disables public links. The service also attempts to remove uploaded
							files.
						</Trans>
					</p>
					<p>
						<Trans id="privacy.help">
							Account deletion does not clear pending files in your browser or remove separately submitted feedback.
							Backups may retain older copies until replaced. For help with access, deletion or feedback, email us with
							the approximate submission time and a brief description. Do not send passwords or full resumes.
						</Trans>
					</p>
					<a className="text-primary underline underline-offset-4" href={`mailto:${supportEmail}`}>
						{supportEmail}
					</a>
				</section>
			</main>
			<footer className="border-t border-line px-5 py-8 text-center text-sm text-ink-3">
				<div className="mx-auto mb-6 max-w-3xl">
					<SiteNavigation path="/privacy" />
				</div>
				十三月简历 · <a href={`mailto:${supportEmail}`}>{supportEmail}</a> · Reactive Resume / MIT
			</footer>
		</>
	);
}
