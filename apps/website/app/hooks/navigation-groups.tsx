import { SiDiscord } from "@icons-pack/react-simple-icons";
import { useTranslation } from "react-i18next";
import {
	AcknowledgementsIcon,
	CaelusIcon,
	CalendarIcon,
	CatalogueIcon,
	ChecklistIcon,
	CosmeticsIcon,
	DailyGuidesIcon,
	PuzzlesIcon,
	ScheduleIcon,
	ShardEruptionsIcon,
	SkyProfilesIcon,
	SpiritsIcon,
	TermsPrivacyIcon,
	ThatskylinkIcon,
	WhatsHappeningInSkyIcon,
} from "~/components/SkyIcons.js";
import {
	APPLICATION_NAME,
	INVITE_APPLICATION_URL,
	INVITE_SUPPORT_SERVER_URL,
} from "~/utility/constants";
import { PUZZLES_SHORT_DESCRIPTION, PUZZLES_TITLE } from "~/utility/puzzles.js";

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
	return [
		{
			id: "features",
			label: t("navigation.features", { ns: "general" }),
			items: [
				{
					to: "/calendar",
					label: t("calendar.name", { ns: "features" }),
					icon: <CalendarIcon className="h-5 w-5" />,
					description: t("calendar.description-short", { ns: "features" }),
				},
				{
					to: "/me/catalogue",
					label: t("catalogue.main-title", { ns: "features" }),
					icon: <CatalogueIcon className="h-5 w-5" />,
					description: t("catalogue.description-short", { ns: "features" }),
				},
				{
					to: "/me/checklist",
					label: t("checklist.title", { ns: "features" }),
					icon: <ChecklistIcon className="h-5 w-5" />,
					description: t("checklist.description-short", { ns: "features" }),
				},
				{
					to: "/cosmetics",
					label: t("cosmetics.title", { ns: "features" }),
					icon: <CosmeticsIcon className="h-5 w-5" />,
					description: t("cosmetics.description-short", { ns: "features" }),
				},
				{
					to: "/daily-guides",
					label: t("daily-guides.name", { ns: "features" }),
					icon: <DailyGuidesIcon className="h-5 w-5" />,
					description: t("daily-guides.description-short", { ns: "features" }),
				},
				{
					to: "/puzzles",
					label: PUZZLES_TITLE,
					icon: <PuzzlesIcon className="h-5 w-5" />,
					description: PUZZLES_SHORT_DESCRIPTION,
				},
				{
					to: "/schedule",
					label: t("schedule.name", { ns: "features" }),
					icon: <ScheduleIcon className="h-5 w-5" />,
					description: t("schedule.description-short", { ns: "features" }),
				},
				{
					to: "/shard-eruptions",
					label: t("shard-eruption.name-plural", { ns: "features" }),
					icon: <ShardEruptionsIcon className="h-5 w-5" />,
					description: t("shard-eruption.description-short", { ns: "features" }),
				},
				{
					to: "/sky-profiles",
					label: t("sky-profile.name-plural", { ns: "features" }),
					icon: <SkyProfilesIcon className="h-5 w-5" />,
					description: t("sky-profile.description-short", { ns: "features" }),
				},
				{
					to: "/spirits",
					label: t("spirit-plural", { ns: "general" }),
					icon: <SpiritsIcon className="h-5 w-5" />,
					description: t("spirits.description-short", { ns: "features" }),
				},
				{
					to: "/thatskylink",
					label: "thatskylink",
					icon: <ThatskylinkIcon className="h-5 w-5" />,
					description: t("thatskylink.description-short", { ns: "features" }),
				},
				{
					to: "/whats-happening-in-sky",
					label: t("whats-happening-in-sky.name", { ns: "features" }),
					icon: <WhatsHappeningInSkyIcon className="h-5 w-5" />,
					description: t("whats-happening-in-sky.description-short", { ns: "features" }),
				},
			],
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
					icon: <CaelusIcon className="h-5 w-5" />,
					description: t("navigation.invite-caelus-description", {
						application: APPLICATION_NAME,
						ns: "general",
					}),
					external: true,
				},
				{
					to: "/caelus/terms-privacy",
					label: t("navigation.terms-privacy", { ns: "general" }),
					icon: <TermsPrivacyIcon className="h-5 w-5" />,
					description: t("navigation.terms-privacy-description", { ns: "general" }),
				},
				{
					to: "/acknowledgements",
					label: t("acknowledgements.name", { ns: "features" }),
					icon: <AcknowledgementsIcon className="h-5 w-5" />,
					description: t("acknowledgements.description-short", { ns: "features" }),
				},
			],
		},
	] satisfies NavigationGroup[];
}
