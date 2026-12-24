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
	CHECKLIST_HIDDEN_COLUMNS,
	type ChecklistColumn,
	ChecklistHiddenColumnToLocaleKey,
	type ChecklistSetData,
	checklistRefresh,
	checklistResetPayload,
	shardEruption,
	skyCurrentEventsWithEventTickets,
	skyCurrentSeason,
	skyNow,
	TIME_ZONE,
} from "@thatskyapplication/utility";
import database from "../database.js";
import { client } from "../discord.js";
import { ME_CHECKLIST_URL } from "../utility/constants.js";
import { CustomId } from "../utility/custom-id.js";
import { MISCELLANEOUS_EMOJIS, shardEruptionEmoji } from "../utility/emojis.js";
import { interactionInvoker, snowflakeDate } from "../utility/functions.js";

interface ChecklistOptions {
	userId: Snowflake;
	locale: Locale;
}

export async function checklist({
	userId,
	locale,
}: ChecklistOptions): Promise<[APIMessageTopLevelComponent]> {
	let checklistPacket = await database
		.selectFrom("checklist")
		.selectAll()
		.where("user_id", "=", userId)
		.executeTakeFirst();

	if (checklistPacket) {
		const updatedChecklistPacket = await checklistRefresh(database, checklistPacket);

		if (updatedChecklistPacket) {
			checklistPacket = updatedChecklistPacket;
		}
	}

	const now = skyNow();
	const shard = shardEruption(now);

	const shardEruptionButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		style: ButtonStyle.Secondary,
		custom_id: CustomId.ChecklistShardEruptionsShow,
		label: t("checklist.shard-eruptions-show-button-label", {
			lng: locale,
			ns: "features",
		}),
	};

	if (shard) {
		shardEruptionButton.emoji = shardEruptionEmoji(shard.strong);
	}

	const season = skyCurrentSeason(now);

	const eventsWithEventTickets = skyCurrentEventsWithEventTickets(now).size;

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

	if (!checklistPacket?.daily_quests_hidden) {
		containerComponents.push(
			{
				type: ComponentType.Section,
				accessory: checklistPacket?.daily_quests
					? {
							type: ComponentType.Button,
							style: ButtonStyle.Danger,
							custom_id: `${CustomId.ChecklistDailyQuestsComplete}§1`,
							label: t("reset", {
								lng: locale,
								ns: "general",
							}),
						}
					: {
							type: ComponentType.Button,
							style: ButtonStyle.Secondary,
							custom_id: `${CustomId.ChecklistDailyQuestsComplete}§0`,
							label: t("checklist.complete", {
								lng: locale,
								ns: "features",
							}),
						},
				components: [
					{
						type: ComponentType.TextDisplay,
						content: checklistPacket?.daily_quests
							? t("checklist.daily-quests-message-complete", { lng: locale, ns: "features" })
							: t("checklist.daily-quests-message-incomplete", { lng: locale, ns: "features" }),
					},
				],
			},
			{
				type: ComponentType.ActionRow,
				components: [
					{
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: CustomId.ChecklistDailyQuestsShow,
						label: t("checklist.daily-quests-show-button-label", {
							lng: locale,
							ns: "features",
						}),
						emoji: MISCELLANEOUS_EMOJIS.DailyGuides,
					},
				],
			},
		);
	}

	if (season && !checklistPacket?.seasonal_candles_hidden) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: checklistPacket?.seasonal_candles
				? {
						type: ComponentType.Button,
						style: ButtonStyle.Danger,
						custom_id: `${CustomId.ChecklistSeasonalCandlesComplete}§1`,
						label: t("reset", {
							lng: locale,
							ns: "general",
						}),
					}
				: {
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: `${CustomId.ChecklistSeasonalCandlesComplete}§0`,
						label: t("checklist.complete", {
							lng: locale,
							ns: "features",
						}),
					},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: checklistPacket?.seasonal_candles
						? t("checklist.seasonal-candles-message-complete", {
								lng: locale,
								ns: "features",
							})
						: t("checklist.seasonal-candles-message-incomplete", {
								lng: locale,
								ns: "features",
							}),
				},
			],
		});
	}

	if (!checklistPacket?.eye_of_eden_hidden) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: checklistPacket?.eye_of_eden
				? {
						type: ComponentType.Button,
						style: ButtonStyle.Danger,
						custom_id: `${CustomId.ChecklistEyeOfEdenComplete}§1`,
						label: t("reset", {
							lng: locale,
							ns: "general",
						}),
					}
				: {
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: `${CustomId.ChecklistEyeOfEdenComplete}§0`,
						label: t("checklist.complete", {
							lng: locale,
							ns: "features",
						}),
					},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: checklistPacket?.eye_of_eden
						? t("checklist.eye-of-eden-message-complete", { lng: locale, ns: "features" })
						: t("checklist.eye-of-eden-message-incomplete", { lng: locale, ns: "features" }),
				},
			],
		});
	}

	if (!checklistPacket?.shard_eruptions_hidden) {
		containerComponents.push(
			{
				type: ComponentType.Section,
				accessory: checklistPacket?.shard_eruptions
					? {
							type: ComponentType.Button,
							style: ButtonStyle.Danger,
							custom_id: `${CustomId.ChecklistShardEruptionsComplete}§1`,
							label: t("reset", {
								lng: locale,
								ns: "general",
							}),
						}
					: {
							type: ComponentType.Button,
							style: ButtonStyle.Secondary,
							custom_id: `${CustomId.ChecklistShardEruptionsComplete}§0`,
							label: t("checklist.complete", {
								lng: locale,
								ns: "features",
							}),
							disabled: shard === null,
						},
				components: [
					{
						type: ComponentType.TextDisplay,
						content:
							shard === null
								? t("checklist.shard-eruptions-message-none", { lng: locale, ns: "features" })
								: checklistPacket?.shard_eruptions
									? t("checklist.shard-eruptions-message-complete", {
											lng: locale,
											ns: "features",
										})
									: t("checklist.shard-eruptions-message-incomplete", {
											lng: locale,
											ns: "features",
										}),
					},
				],
			},
			{
				type: ComponentType.ActionRow,
				components: [shardEruptionButton],
			},
		);
	}

	if (!checklistPacket?.dye_workshop_hidden) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: checklistPacket?.dye_workshop
				? {
						type: ComponentType.Button,
						style: ButtonStyle.Danger,
						custom_id: `${CustomId.ChecklistDyeWorkshopComplete}§1`,
						label: t("reset", {
							lng: locale,
							ns: "general",
						}),
					}
				: {
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: `${CustomId.ChecklistDyeWorkshopComplete}§0`,
						label: t("checklist.complete", {
							lng: locale,
							ns: "features",
						}),
					},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: checklistPacket?.dye_workshop
						? t("checklist.dye-workshop-message-complete", {
								lng: locale,
								ns: "features",
							})
						: t("checklist.dye-workshop-message-incomplete", {
								lng: locale,
								ns: "features",
							}),
				},
			],
		});
	}

	if (!checklistPacket?.nesting_workshop_hidden) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: checklistPacket?.nesting_workshop
				? {
						type: ComponentType.Button,
						style: ButtonStyle.Danger,
						custom_id: `${CustomId.ChecklistNestingWorkshopComplete}§1`,
						label: t("reset", {
							lng: locale,
							ns: "general",
						}),
					}
				: {
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: `${CustomId.ChecklistNestingWorkshopComplete}§0`,
						label: t("checklist.complete", {
							lng: locale,
							ns: "features",
						}),
					},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: checklistPacket?.nesting_workshop
						? t("checklist.nesting-workshop-message-complete", {
								lng: locale,
								ns: "features",
							})
						: t("checklist.nesting-workshop-message-incomplete", {
								lng: locale,
								ns: "features",
							}),
				},
			],
		});
	}

	if (!checklistPacket?.lightmending_hidden) {
		const lightmendingMessage = checklistPacket?.lightmending
			? t("checklist.lightmending-message-complete", { lng: locale, ns: "features" })
			: t("checklist.lightmending-message-incomplete", { lng: locale, ns: "features" });

		containerComponents.push({
			type: ComponentType.Section,
			accessory: checklistPacket?.lightmending
				? {
						type: ComponentType.Button,
						style: ButtonStyle.Danger,
						custom_id: `${CustomId.ChecklistLightmendingComplete}§1`,
						label: t("reset", {
							lng: locale,
							ns: "general",
						}),
					}
				: {
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: `${CustomId.ChecklistLightmendingComplete}§0`,
						label: t("checklist.complete", {
							lng: locale,
							ns: "features",
						}),
					},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: `[${lightmendingMessage}](${t("checklist.lightmending-wiki-button-url", { lng: locale, ns: "features" })})`,
				},
			],
		});
	}

	if (!checklistPacket?.do_not_disturb_hidden) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: checklistPacket?.do_not_disturb
				? {
						type: ComponentType.Button,
						style: ButtonStyle.Danger,
						custom_id: `${CustomId.ChecklistDoNotDisturbBlessingComplete}§1`,
						label: t("reset", {
							lng: locale,
							ns: "general",
						}),
					}
				: {
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: `${CustomId.ChecklistDoNotDisturbBlessingComplete}§0`,
						label: t("checklist.complete", {
							lng: locale,
							ns: "features",
						}),
					},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: checklistPacket?.do_not_disturb
						? t("checklist.do-not-disturb-blessing-message-complete", {
								lng: locale,
								ns: "features",
							})
						: t("checklist.do-not-disturb-blessing-message-incomplete", {
								lng: locale,
								ns: "features",
							}),
				},
			],
		});
	}

	if (!checklistPacket?.aviary_village_cafe_bun_hidden) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: checklistPacket?.aviary_village_cafe_bun
				? {
						type: ComponentType.Button,
						style: ButtonStyle.Danger,
						custom_id: `${CustomId.ChecklistAviaryVillageCafeBunComplete}§1`,
						label: t("reset", {
							lng: locale,
							ns: "general",
						}),
					}
				: {
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: `${CustomId.ChecklistAviaryVillageCafeBunComplete}§0`,
						label: t("checklist.complete", {
							lng: locale,
							ns: "features",
						}),
					},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: checklistPacket?.aviary_village_cafe_bun
						? t("checklist.aviary-village-cafe-bun-message-complete", {
								lng: locale,
								ns: "features",
							})
						: t("checklist.aviary-village-cafe-bun-message-incomplete", {
								lng: locale,
								ns: "features",
							}),
				},
			],
		});
	}

	if (eventsWithEventTickets > 0 && !checklistPacket?.event_tickets_hidden) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: checklistPacket?.event_tickets
				? {
						type: ComponentType.Button,
						style: ButtonStyle.Danger,
						custom_id: `${CustomId.ChecklistEventTicketsComplete}§1`,
						label: t("reset", {
							lng: locale,
							ns: "general",
						}),
					}
				: {
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: `${CustomId.ChecklistEventTicketsComplete}§0`,
						label: t("checklist.complete", {
							lng: locale,
							ns: "features",
						}),
					},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: checklistPacket?.event_tickets
						? t("checklist.event-tickets-message-complete", {
								lng: locale,
								ns: "features",
							})
						: t(
								eventsWithEventTickets > 1
									? "checklist.event-tickets-message-incomplete-all-events"
									: "checklist.event-tickets-message-incomplete",
								{
									lng: locale,
									ns: "features",
								},
							),
				},
			],
		});
	}

	if (containerComponents.length === 2) {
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
					...CHECKLIST_HIDDEN_COLUMNS.map((column): APISectionComponent => {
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
									content: t(ChecklistHiddenColumnToLocaleKey[column], { lng: locale }),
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
	key:
		| "aviary_village_cafe_bun"
		| "daily_quests"
		| "do_not_disturb"
		| "dye_workshop"
		| "event_tickets"
		| "eye_of_eden"
		| "lightmending"
		| "nesting_workshop"
		| "seasonal_candles"
		| "shard_eruptions",
) {
	const customId = interaction.data.custom_id;
	await update(interaction, key, customId.slice(customId.indexOf("§") + 1) === "0");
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

async function update(
	interaction: APIMessageComponentButtonInteraction,
	column: ChecklistColumn,
	value: boolean,
) {
	const userId = interactionInvoker(interaction).id;
	const now = snowflakeDate(interaction.id);

	await database.transaction().execute(async (transaction) => {
		await transaction
			.insertInto("checklist")
			.values({ user_id: userId, last_updated_at: now })
			.onConflict((oc) => oc.column("user_id").doNothing())
			.execute();

		const checklistPacket = await transaction
			.selectFrom("checklist")
			.selectAll()
			.where("user_id", "=", userId)
			.forUpdate()
			.executeTakeFirstOrThrow();

		const payload: ChecklistSetData = checklistResetPayload(checklistPacket.last_updated_at, now);
		payload[column] = value;

		await transaction.updateTable("checklist").set(payload).where("user_id", "=", userId).execute();
	});
}
