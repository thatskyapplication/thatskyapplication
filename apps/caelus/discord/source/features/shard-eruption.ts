import {
	type APIActionRowComponent,
	type APIButtonComponentWithCustomId,
	type APIChatInputApplicationCommandInteraction,
	type APIMessageComponentButtonInteraction,
	type APIMessageComponentSelectMenuInteraction,
	type APIMessageTopLevelComponent,
	type APISelectMenuComponent,
	type APISelectMenuOption,
	ButtonStyle,
	ComponentType,
	Locale,
	MessageFlags,
	SeparatorSpacingSize,
} from "@discordjs/core";
import { getFixedT, t } from "i18next";
import {
	parsePlainDate,
	resolveShardEruptionMaximumDate,
	shardEruption,
	shardEruptionContainer,
	SHARD_ERUPTION_START_DATE,
	skyNow,
	skyToday,
	TIME_ZONE,
} from "@thatskyapplication/utility";
import { client } from "../discord.js";
import {
	MAXIMUM_STRING_SELECT_MENU_OPTIONS_LIMIT,
	SHARD_ERUPTION_URL,
} from "../utility/constants.js";
import { CustomId, SHARD_ERUPTION_DATES } from "../utility/custom-id.js";
import { EMOJIS, MISCELLANEOUS_EMOJIS, shardEruptionEmoji } from "../utility/emojis.js";

function generateShardEruptionSelectMenuOptions(
	date: Temporal.ZonedDateTime,
	indexStart: number,
	locale: Locale,
) {
	const options = [];
	const maximumIndex = MAXIMUM_STRING_SELECT_MENU_OPTIONS_LIMIT + indexStart;

	for (let index = indexStart; index < maximumIndex; index++) {
		const optionDate = date.add({ days: index });
		const shard = shardEruption(optionDate);

		// https://github.com/discord/discord-api-docs/issues/7310
		const dateString = Intl.DateTimeFormat(locale, {
			timeZone: TIME_ZONE,
			weekday: "short",
			day: "numeric",
			month: "short",
			year: "numeric",
		}).format(optionDate.epochMilliseconds);

		const stringSelectMenuOption: APISelectMenuOption = {
			label: dateString,
			value: optionDate.toPlainDate().toString(),
		};

		if (shard) {
			stringSelectMenuOption.emoji = shardEruptionEmoji(shard.strong);
		} else {
			stringSelectMenuOption.emoji = MISCELLANEOUS_EMOJIS.NoShard;
			stringSelectMenuOption.description = t("shard-eruption.browse-no-shard", {
				lng: locale,
				ns: "features",
			});
		}

		options.push(stringSelectMenuOption);
	}

	return options;
}

interface ShardEruptionOptions {
	date?: Temporal.PlainDate | null;
	ephemeral?: boolean | undefined;
	newMessage?: boolean;
}

export async function today(
	interaction:
		| APIChatInputApplicationCommandInteraction
		| APIMessageComponentButtonInteraction
		| APIMessageComponentSelectMenuInteraction,
	{ date = null, ephemeral, newMessage }: ShardEruptionOptions = {},
) {
	const components = todayData(interaction.locale, date);
	let flags = MessageFlags.IsComponentsV2;

	if (ephemeral) {
		flags |= MessageFlags.Ephemeral;
	}

	if (newMessage) {
		await client.api.interactions.reply(interaction.id, interaction.token, { components, flags });
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, { components });
	}
}

function todayData(
	locale: Locale,
	requestedDate: Temporal.PlainDate | null = null,
	navigation = true,
): [APIMessageTopLevelComponent] {
	const now = skyNow();
	const minimumOffset = SHARD_ERUPTION_START_DATE.toPlainDate().since(now.toPlainDate()).days;

	const maximumOffset = resolveShardEruptionMaximumDate(now.toPlainDate()).since(
		now.toPlainDate(),
	).days;

	const offset = requestedDate?.since(now.toPlainDate()).days ?? 0;
	const effectiveOffset = Math.min(Math.max(offset, minimumOffset), maximumOffset);
	const date = now.add({ days: effectiveOffset });
	const dateString = date.toPlainDate().toString();
	const shardYesterday =
		effectiveOffset === minimumOffset ? undefined : shardEruption(date.subtract({ days: 1 }));
	const shard = shardEruption(now);

	const buttonYesterday: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		custom_id: `${CustomId.ShardEruptionTodayBack}§${now
			.add({ days: Math.max(effectiveOffset - 1, minimumOffset) })
			.toPlainDate()
			.toString()}`,
		disabled: effectiveOffset === minimumOffset,
		label: t("navigation-back", { lng: locale, ns: "general" }),
		style: ButtonStyle.Secondary,
	};

	const button: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		custom_id: CustomId.ShardEruptionTodayToday,
		label: t("today", { lng: locale, ns: "general" }),
		style: ButtonStyle.Primary,
	};

	const buttonTomorrow: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		custom_id: `${CustomId.ShardEruptionTodayNext}§${now
			.add({ days: Math.min(effectiveOffset + 1, maximumOffset) })
			.toPlainDate()
			.toString()}`,
		disabled: effectiveOffset === maximumOffset,
		label: t("navigation-next", { lng: locale, ns: "general" }),
		style: ButtonStyle.Secondary,
	};

	if (shardYesterday) {
		buttonYesterday.emoji = shardEruptionEmoji(shardYesterday.strong);
	}

	if (shard) {
		button.emoji = shardEruptionEmoji(shard.strong);
	}

	const container = shardEruptionContainer({
		date,
		emojis: EMOJIS,
		link: `${SHARD_ERUPTION_URL}?date=${dateString}`,
		locale,
		now,
		t: getFixedT(locale),
	});

	if (navigation) {
		let nextDangerousDate: string | null = null;

		for (let days = 1; days <= maximumOffset - effectiveOffset; days++) {
			const candidate = date.add({ days });
			const eruption = shardEruption(candidate);

			if (!eruption) {
				continue;
			}

			if (days === 1) {
				buttonTomorrow.emoji = shardEruptionEmoji(eruption.strong);
			}

			if (eruption.strong) {
				nextDangerousDate = candidate.toPlainDate().toString();
				break;
			}
		}

		container.components.push(
			{
				type: ComponentType.Separator,
				divider: true,
				spacing: SeparatorSpacingSize.Small,
			},
			{
				type: ComponentType.ActionRow,
				components: [buttonYesterday, button, buttonTomorrow],
			},
			{
				type: ComponentType.ActionRow,
				components: [
					{
						type: ComponentType.Button,
						custom_id: `${CustomId.ShardEruptionTodayNextDangerous}§${nextDangerousDate ?? dateString}`,
						disabled: nextDangerousDate === null,
						emoji: MISCELLANEOUS_EMOJIS.ShardStrong,
						label: t("shard-eruption.next-dangerous", { lng: locale, ns: "features" }),
						style: ButtonStyle.Secondary,
					},
					{
						type: ComponentType.Button,
						custom_id: `${CustomId.ShardEruptionBrowse}§${dateString}`,
						emoji: MISCELLANEOUS_EMOJIS.Globe,
						label: t("shard-eruption.browse", { lng: locale, ns: "features" }),
						style: ButtonStyle.Secondary,
					},
				],
			},
		);
	}

	return [container];
}

export function resolveShardEruptionDate(value: string | undefined) {
	const todayDate = skyToday().toPlainDate();
	return parsePlainDate(value) ?? todayDate.add({ days: Number(value) });
}

export async function browse(
	interaction: APIChatInputApplicationCommandInteraction | APIMessageComponentButtonInteraction,
	{ date = null, ephemeral, newMessage }: ShardEruptionOptions = {},
) {
	const { locale } = interaction;
	const components = browseData(locale, date);
	let flags = MessageFlags.IsComponentsV2;

	if (ephemeral) {
		flags |= MessageFlags.Ephemeral;
	}

	if (newMessage) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			components,
			flags,
		});
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, { components });
	}
}

function browseData(
	locale: Locale,
	requestedDate: Temporal.PlainDate | null = null,
): [APIMessageTopLevelComponent] {
	const today = skyToday();
	const browseInterval = MAXIMUM_STRING_SELECT_MENU_OPTIONS_LIMIT * SHARD_ERUPTION_DATES.length;
	const minimumOffset = SHARD_ERUPTION_START_DATE.toPlainDate().since(today.toPlainDate()).days;

	const maximumOffset =
		resolveShardEruptionMaximumDate(today.toPlainDate()).since(today.toPlainDate()).days -
		browseInterval +
		1;

	const offset = requestedDate?.since(today.toPlainDate()).days ?? 0;
	const effectiveOffset = Math.min(Math.max(offset, minimumOffset), maximumOffset);
	const shardToday = today.add({ days: effectiveOffset });

	return [
		{
			type: ComponentType.Container,
			components: [
				{
					type: ComponentType.TextDisplay,
					content: `## [${t("shard-eruption.name-plural", { lng: locale, ns: "features" })}](${SHARD_ERUPTION_URL})`,
				},
				{
					type: ComponentType.Separator,
					divider: true,
					spacing: SeparatorSpacingSize.Small,
				},
				{
					type: ComponentType.TextDisplay,
					content: t("shard-eruption.browse-description", { lng: locale, ns: "features" }),
				},
				...SHARD_ERUPTION_DATES.map(
					(customId, index): APIActionRowComponent<APISelectMenuComponent> => {
						const currentIndex = MAXIMUM_STRING_SELECT_MENU_OPTIONS_LIMIT * index;

						const placeholderStartDate = Intl.DateTimeFormat(locale, {
							timeZone: TIME_ZONE,
							dateStyle: "short",
						}).format(shardToday.add({ days: currentIndex }).epochMilliseconds);

						const placeholderEndDate = Intl.DateTimeFormat(locale, {
							timeZone: TIME_ZONE,
							dateStyle: "short",
						}).format(
							shardToday.add({ days: MAXIMUM_STRING_SELECT_MENU_OPTIONS_LIMIT * (index + 1) - 1 })
								.epochMilliseconds,
						);

						return {
							type: ComponentType.ActionRow,
							components: [
								{
									type: ComponentType.StringSelect,
									custom_id: customId,
									max_values: 1,
									min_values: 1,
									options: generateShardEruptionSelectMenuOptions(shardToday, currentIndex, locale),
									placeholder: t("time-range", {
										lng: locale,
										ns: "general",
										start: placeholderStartDate,
										end: placeholderEndDate,
									}),
								},
							],
						};
					},
				),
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
							custom_id: `${CustomId.ShardEruptionBrowseBack}§${today
								.add({ days: Math.max(effectiveOffset - browseInterval, minimumOffset) })
								.toPlainDate()
								.toString()}`,
							disabled: effectiveOffset === minimumOffset,
							emoji: MISCELLANEOUS_EMOJIS.ChevronLeft,
							label: t("navigation-back", { lng: locale, ns: "general" }),
							style: ButtonStyle.Secondary,
						},
						{
							type: ComponentType.Button,
							custom_id: CustomId.ShardEruptionBrowseToday,
							emoji: MISCELLANEOUS_EMOJIS.Calendar,
							label: t("today", { lng: locale, ns: "general" }),
							style: ButtonStyle.Primary,
						},
						{
							type: ComponentType.Button,
							custom_id: `${CustomId.ShardEruptionBrowseNext}§${today
								.add({ days: Math.min(effectiveOffset + browseInterval, maximumOffset) })
								.toPlainDate()
								.toString()}`,
							disabled: effectiveOffset === maximumOffset,
							emoji: MISCELLANEOUS_EMOJIS.ChevronRight,
							label: t("navigation-next", { lng: locale, ns: "general" }),
							style: ButtonStyle.Secondary,
						},
					],
				},
			],
		},
	];
}
