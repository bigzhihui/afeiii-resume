import { RouterProvider } from "@tanstack/react-router";
import ReactDOM from "react-dom/client";
import { followReducedMotion } from "./libs/motion";
import { getRouter } from "./router";
import "./index.css";

const rootElement = document.getElementById("app");
if (!rootElement) throw new Error("Root element not found");

followReducedMotion();

const router = await getRouter();

// The server may send the homepage prerendered into #app. React replaces it on its first render, so that render waits
// for the route to load; otherwise the prerendered page would give way to a loading screen before coming back.
if (rootElement.hasChildNodes()) await router.load();

// Only marketing pages have this site graph. Leave public resume cards and root shells alone.
if (document.head.querySelector('script[type="application/ld+json"]')) {
	document.head
		.querySelectorAll(
			'link[rel="canonical"],link[hreflang],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]',
		)
		.forEach((element) => element.remove());
}
document.head.querySelectorAll('title, meta[name="description"], meta[name="robots"]').forEach((element) => {
	element.remove();
});

ReactDOM.createRoot(rootElement).render(<RouterProvider router={router} />);
