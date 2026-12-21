import { SiDiscord } from "@icons-pack/react-simple-icons";
import {
	AlarmClock,
	BookOpenCheck,
	Bot,
	CalendarDays,
	CheckSquare,
	Clock,
	ExternalLinkIcon,
	Grid3x3,
	History,
	Hourglass,
	LinkIcon,
	TextSearch,
	Users,
	Zap,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useRouteLoaderData } from "react-router";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import type { loader as rootLoader } from "~/root";
import {
	APPLICATION_NAME,
	INVITE_APPLICATION_URL,
	INVITE_SUPPORT_SERVER_URL,
} from "~/utility/constants";
import { CROSSWORDS_DESCRIPTION, CROSSWORDS_TITLE } from "~/utility/crosswords.js";
import { EMOJIS } from "~/utility/emojis.js";
import { WORD_SEARCHES_DESCRIPTION, WORD_SEARCHES_TITLE } from "~/utility/word-search.js";

export interface NavigationItem {
	to: string;
	label: string;
	icon: React.ReactNode;
	description: string;
	external?: true;
}

export interface NavigationGroup {
	id: "features" | "links";
	label: string;
	items: readonly NavigationItem[];
}

export function useNavigationGroups(): readonly NavigationGroup[] {
	const { t } = useTranslation();
	const wordSearchAvailable =
		useRouteLoaderData<typeof rootLoader>("root")?.wordSearchAvailable ?? false;

	const featureItems: NavigationItem[] = [
		{
			to: "/calendar",
			label: t("calendar.name", { ns: "features" }),
			icon: <CalendarDays className="h-5 w-5" />,
			description: t("calendar.description-short", { ns: "features" }),
		},
		{
			to: "/me/catalogue",
			label: t("catalogue.main-title", { ns: "features" }),
			icon: <BookOpenCheck className="h-5 w-5" />,
			description: t("catalogue.description-short", { ns: "features" }),
		},
		{
			to: "/me/checklist",
			label: t("checklist.title", { ns: "features" }),
			icon: <CheckSquare className="h-5 w-5" />,
			description: t("checklist.description-short", { ns: "features" }),
		},
		{
			to: "/cosmetics",
			label: t("cosmetics.title", { ns: "features" }),
			icon: <EmojiIcon className="h-5 w-5" emoji={EMOJIS.OUTFIT_EMOJIS.Outfit01} />,
			description: t("cosmetics.description-short", { ns: "features" }),
		},
		{
			to: "/puzzles/crosswords",
			label: CROSSWORDS_TITLE,
			icon: <Grid3x3 className="h-5 w-5" />,
			description: CROSSWORDS_DESCRIPTION,
		},
		{
			to: "/daily-guides",
			label: t("daily-guides.name", { ns: "features" }),
			icon: <Clock className="h-5 w-5" />,
			description: t("daily-guides.description-short", { ns: "features" }),
		},
		{
			to: "/schedule",
			label: t("schedule.name", { ns: "features" }),
			icon: <AlarmClock className="h-5 w-5" />,
			description: t("schedule.description-short", { ns: "features" }),
		},
		{
			to: "/shard-eruptions",
			label: t("shard-eruption.name-plural", { ns: "features" }),
			icon: <Zap className="h-5 w-5" />,
			description: t("shard-eruption.description-short", { ns: "features" }),
		},
		{
			to: "/sky-profiles",
			label: t("sky-profile.name-plural", { ns: "features" }),
			icon: <Users className="h-5 w-5" />,
			description: t("sky-profile.description-short", { ns: "features" }),
		},
		{
			to: "/spirits",
			label: t("spirit-plural", { ns: "general" }),
			icon: <History className="h-5 w-5" />,
			description: t("spirits.description-short", { ns: "features" }),
		},
		{
			to: "/thatskylink",
			label: "thatskylink",
			icon: <LinkIcon className="h-5 w-5" />,
			description: t("thatskylink.description-short", { ns: "features" }),
		},
		{
			to: "/whats-happening-in-sky",
			label: t("whats-happening-in-sky.name", { ns: "features" }),
			icon: <Hourglass className="h-5 w-5" />,
			description: t("whats-happening-in-sky.description-short", { ns: "features" }),
		},
	];

	if (wordSearchAvailable) {
		featureItems.push({
			to: "/puzzles/word-searches",
			label: WORD_SEARCHES_TITLE,
			icon: <TextSearch className="h-5 w-5" />,
			description: WORD_SEARCHES_DESCRIPTION,
		});
	}

	return [
		{
			id: "features",
			label: t("navigation.features", { ns: "general" }),
			items: featureItems,
		},
		{
			id: "links",
			label: t("navigation.links", { ns: "general" }),
			items: [
				{
					to: INVITE_SUPPORT_SERVER_URL,
					label: t("support-server", { ns: "general" }),
					icon: <SiDiscord className="h-5 w-5" />,
					description: t("navigation.support-server-description", { ns: "general" }),
					external: true,
				},
				{
					to: INVITE_APPLICATION_URL,
					label: t("navigation.invite-caelus", { application: APPLICATION_NAME, ns: "general" }),
					icon: <Bot className="h-5 w-5" />,
					description: t("navigation.invite-caelus-description", {
						application: APPLICATION_NAME,
						ns: "general",
					}),
					external: true,
				},
				{
					to: "/caelus/terms-privacy",
					label: t("navigation.terms-privacy", { ns: "general" }),
					icon: <ExternalLinkIcon className="h-5 w-5" />,
					description: t("navigation.terms-privacy-description", { ns: "general" }),
				},
				{
					to: "/acknowledgements",
					label: t("acknowledgements.name", { ns: "features" }),
					icon: <ExternalLinkIcon className="h-5 w-5" />,
					description: t("acknowledgements.description-short", { ns: "features" }),
				},
			],
		},
	] satisfies NavigationGroup[];
}
