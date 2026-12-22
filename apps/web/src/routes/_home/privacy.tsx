import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/features/privacy/page";
import { getPrivacyMeta } from "@/libs/seo";

export const Route = createFileRoute("/_home/privacy")({
	component: PrivacyPage,
	head: () => {
		return {
			meta: [{ title: getPrivacyMeta().title }, { name: "description", content: getPrivacyMeta().description }],
		};
	},
});
