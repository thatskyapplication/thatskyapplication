export const CDN_URL = "https://cdn.thatskyapplication.com" as const;

export function dailyGuidesQuestRoute<Quest extends string>(
	quest: Quest,
): `${typeof CDN_URL}/daily_guides/quests/${Quest}.avif` {
	return `${CDN_URL}/daily_guides/quests/${quest}.avif`;
}
