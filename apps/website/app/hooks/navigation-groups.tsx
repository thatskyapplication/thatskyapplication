import { SiDiscord } from "@icons-pack/react-simple-icons";
import {
	AlarmClock,
	BookOpenCheck,
	Bot,
	CalendarDays,
	CheckSquare,
	Clock,
	ExternalLinkIcon,
	History,
	Hourglass,
	LinkIcon,
	Users,
	Zap,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { INVITE_APPLICATION_URL, INVITE_SUPPORT_SERVER_URL } from "~/utility/constants";
import { EMOJIS } from "~/utility/emojis.js";

export interface NavigationItem {
	to: string;
	label: string;
	icon: React.ReactNode;
	description: string;
	external?: true;
}

export interface NavigationGroup {
	label: string;
	items: readonly NavigationItem[];
}

export function useNavigationGroups(): readonly NavigationGroup[] {
	const { t } = useTranslation();

	return [
		{
			label: "Features",
			items: [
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
			],
		},
		{
			label: "Links",
			items: [
				{
					to: INVITE_SUPPORT_SERVER_URL,
					label: t("support-server", { ns: "general" }),
					icon: <SiDiscord className="h-5 w-5" />,
					description: "Join our Discord support server.",
					external: true,
				},
				{
					to: INVITE_APPLICATION_URL,
					label: "Invite Caelus",
					icon: <Bot className="h-5 w-5" />,
					description: "Add Caelus to your Discord server.",
					external: true,
				},
				{
					to: "/caelus/terms-privacy",
					label: "Terms & privacy",
					icon: <ExternalLinkIcon className="h-5 w-5" />,
					description: "Terms of service and privacy policy.",
				},
				{
					to: "/acknowledgements",
					label: "Acknowledgements",
					icon: <ExternalLinkIcon className="h-5 w-5" />,
					description: "Community contributors and credits.",
				},
			],
		},
	] satisfies NavigationGroup[];
}
