import {
	type APIButtonComponentWithCustomId,
	type APIComponentInContainer,
	type APIMessageComponentButtonInteraction,
	type APIMessageTopLevelComponent,
	type APISectionComponent,
	ButtonStyle,
	ComponentType,
	type Locale,
	SeparatorSpacingSize,
	type Snowflake,
} from "@discordjs/core";
import { t } from "i18next";
import {
	CHECKLIST_ACTIVITIES,
	CHECKLIST_HIDDEN_COLUMNS,
	type ChecklistActivity,
	type ChecklistColumn,
	checklistAvailability,
	checklistLocaleKeys,
	fetchAndRefreshChecklist,
	skyNow,
	TIME_ZONE,
	updateChecklist,
} from "@thatskyapplication/utility";
import database from "../database.js";
import { client } from "../discord.js";
import { ME_CHECKLIST_URL } from "../utility/constants.js";
import { CustomId } from "../utility/custom-id.js";
import { MISCELLANEOUS_EMOJIS, shardEruptionEmoji } from "../utility/emojis.js";
import { interactionInvoker, snowflakeDate } from "../utility/functions.js";

const ChecklistActivityToCustomId = {
	daily_quests: CustomId.ChecklistDailyQuestsComplete,
	seasonal_candles: CustomId.ChecklistSeasonalCandlesComplete,
	eye_of_eden: CustomId.ChecklistEyeOfEdenComplete,
	shard_eruptions: CustomId.ChecklistShardEruptionsComplete,
	dye_workshop: CustomId.ChecklistDyeWorkshopComplete,
	nesting_workshop: CustomId.ChecklistNestingWorkshopComplete,
	lightmending: CustomId.ChecklistLightmendingComplete,
	do_not_disturb: CustomId.ChecklistDoNotDisturbBlessingComplete,
	aviary_village_cafe_bun: CustomId.ChecklistAviaryVillageCafeBunComplete,
	event_tickets: CustomId.ChecklistEventTicketsComplete,
} as const satisfies Record<ChecklistActivity, CustomId>;

export function checklistActivityForCustomId(id: string) {
	return CHECKLIST_ACTIVITIES.find((activity) => ChecklistActivityToCustomId[activity] === id);
}

interface ChecklistOptions {
	userId: Snowflake;
	locale: Locale;
}

export async function checklist({
	userId,
	locale,
}: ChecklistOptions): Promise<[APIMessageTopLevelComponent]> {
	const checklistPacket = await fetchAndRefreshChecklist(database, userId);
	const now = skyNow();
	const { visible, shard, eventsWithEventTickets } = checklistAvailability(checklistPacket, now);

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Secondary,
				custom_id: CustomId.ChecklistSettings,
				emoji: MISCELLANEOUS_EMOJIS.Settings,
			},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: `## [${new Intl.DateTimeFormat(locale, { timeZone: TIME_ZONE, dateStyle: "full" }).format(now.epochMilliseconds)}](${ME_CHECKLIST_URL})`,
				},
			],
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	for (const activity of visible) {
		const complete = checklistPacket?.[activity] ?? false;
		const keys = checklistLocaleKeys(activity, eventsWithEventTickets);
		const unavailable = activity === "shard_eruptions" && shard === null;
		const message = t(
			unavailable
				? "checklist.shard-eruptions-message-none"
				: complete
					? keys.complete
					: keys.incomplete,
			{ lng: locale, ns: "features" },
		);
		const button: APIButtonComponentWithCustomId = {
			type: ComponentType.Button,
			style: complete ? ButtonStyle.Danger : ButtonStyle.Secondary,
			custom_id: `${ChecklistActivityToCustomId[activity]}§${Number(complete)}`,
			label: complete
				? t("reset", { lng: locale, ns: "general" })
				: t("checklist.complete", { lng: locale, ns: "features" }),
		};

		if (activity === "shard_eruptions" && !complete) {
			button.disabled = unavailable;
		}

		containerComponents.push({
			type: ComponentType.Section,
			accessory: button,
			components: [
				{
					type: ComponentType.TextDisplay,
					content:
						activity === "lightmending"
							? `[${message}](${t("checklist.lightmending-wiki-button-url", { lng: locale, ns: "features" })})`
							: message,
				},
			],
		});

		if (activity === "daily_quests") {
			containerComponents.push({
				type: ComponentType.ActionRow,
				components: [
					{
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: CustomId.ChecklistDailyQuestsShow,
						label: t("checklist.daily-quests-show-button-label", { lng: locale, ns: "features" }),
						emoji: MISCELLANEOUS_EMOJIS.DailyGuides,
					},
				],
			});
		}

		if (activity === "shard_eruptions") {
			const shardEruptionButton: APIButtonComponentWithCustomId = {
				type: ComponentType.Button,
				style: ButtonStyle.Secondary,
				custom_id: CustomId.ChecklistShardEruptionsShow,
				label: t("checklist.shard-eruptions-show-button-label", { lng: locale, ns: "features" }),
			};

			if (shard) {
				shardEruptionButton.emoji = shardEruptionEmoji(shard.strong);
			}

			containerComponents.push({
				type: ComponentType.ActionRow,
				components: [shardEruptionButton],
			});
		}
	}

	if (visible.length === 0) {
		containerComponents.push({
			type: ComponentType.TextDisplay,
			content: t("checklist.nothing-to-do", { lng: locale, ns: "features" }),
		});
	}

	return [{ type: ComponentType.Container, components: containerComponents }];
}

export async function checklistView(interaction: APIMessageComponentButtonInteraction) {
	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: await checklist({
			userId: interactionInvoker(interaction).id,
			locale: interaction.locale,
		}),
	});
}

export async function checklistSettings(interaction: APIMessageComponentButtonInteraction) {
	const { locale } = interaction;
	const current = t("settings.name", { lng: locale, ns: "features" });

	const checklistPacket = await database
		.selectFrom("checklist")
		.select(CHECKLIST_HIDDEN_COLUMNS)
		.where("user_id", "=", interactionInvoker(interaction).id)
		.executeTakeFirst();

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: [
			{
				type: ComponentType.Container,
				components: [
					{
						type: ComponentType.TextDisplay,
						content: `## ${current}\n\n-# ${t("checklist.title", { lng: locale, ns: "features" })} → ${current}`,
					},
					{
						type: ComponentType.Separator,
						divider: true,
						spacing: SeparatorSpacingSize.Small,
					},
					...CHECKLIST_ACTIVITIES.map((activity): APISectionComponent => {
						const column = `${activity}_hidden` as const;
						const hidden = checklistPacket?.[column] ?? false;

						return {
							type: ComponentType.Section,
							accessory: {
								type: ComponentType.Button,
								style: hidden ? ButtonStyle.Success : ButtonStyle.Secondary,
								custom_id: `${CustomId.ChecklistSettingsVisibility}§${column}§${Number(hidden)}`,
								emoji: hidden ? MISCELLANEOUS_EMOJIS.Eye : MISCELLANEOUS_EMOJIS.EyeOff,
								label: t(hidden ? "show" : "hide", { lng: locale, ns: "general" }),
							},
							components: [
								{
									type: ComponentType.TextDisplay,
									content: t(checklistLocaleKeys(activity).name, { lng: locale }),
								},
							],
						};
					}),
					{
						type: ComponentType.Separator,
						divider: true,
						spacing: SeparatorSpacingSize.Small,
					},
					{
						type: ComponentType.ActionRow,
						components: [
							{
								type: ComponentType.Button,
								style: ButtonStyle.Secondary,
								custom_id: CustomId.ChecklistView,
								emoji: MISCELLANEOUS_EMOJIS.ArrowLeft,
								label: t("navigation-back", { lng: locale, ns: "general" }),
							},
						],
					},
				],
			},
		],
	});
}

export async function checklistToggle(
	interaction: APIMessageComponentButtonInteraction,
	activity: ChecklistActivity,
	complete: string | undefined,
) {
	await update(interaction, activity, complete === "0");
	await checklistView(interaction);
}

export async function checklistSettingsVisibility(
	interaction: APIMessageComponentButtonInteraction,
	column: string | undefined,
	hidden: string | undefined,
) {
	const hiddenColumn = CHECKLIST_HIDDEN_COLUMNS.find(
		(checklistHiddenColumn) => checklistHiddenColumn === column,
	);

	if (!hiddenColumn) {
		throw new Error("Received an unknown checklist column whilst updating visibility.");
	}

	await update(interaction, hiddenColumn, hidden === "0");
	await checklistSettings(interaction);
}

function update(
	interaction: APIMessageComponentButtonInteraction,
	column: ChecklistColumn,
	value: boolean,
) {
	return updateChecklist(
		database,
		interactionInvoker(interaction).id,
		{ [column]: value },
		snowflakeDate(interaction.id),
	);
}
