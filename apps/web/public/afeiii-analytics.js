// Only mark eligible public pages. The shared feedback widget checks consent before loading analytics.
(() => {
	if (location.hostname !== "resume.afeiii.com") return;
	const path = location.pathname.replace(/\/$/, "") || "/";
	if (/^\/(?:[a-z]{2}(?:-[a-zA-Z]{2,4})?)?$/.test(path) || ["/privacy", "/ats-checker"].includes(path)) {
		document.currentScript.dataset.afeiiiAnalytics = "1de4c686fa1e40889ff348db015c2e5f";
	}
})();
