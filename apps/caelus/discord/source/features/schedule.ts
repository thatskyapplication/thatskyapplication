import {
	type APIButtonComponentWithCustomId,
	type APIChatInputApplicationCommandInteraction,
	type APIComponentInContainer,
	type APIMessageComponentButtonInteraction,
	type APIMessageComponentSelectMenuInteraction,
	type APIMessageTopLevelComponent,
	type APISelectMenuOption,
	type APITextDisplayComponent,
	ButtonStyle,
	ComponentType,
	type InteractionsAPI,
	type Locale,
	MessageFlags,
	SeparatorSpacingSize,
} from "@discordjs/core";
import { getFixedT, t } from "i18next";
import { patchNoteVersion, upcomingPatchNote } from "@thatskyapplication/sky-links";
import {
	auroraSchedule,
	aviarysFireworkFestivalSchedule,
	spiritWikiMarkdownLink,
	DOUBLE_HEART_EVENTS,
	dreamsSkaterSchedule,
	EventId,
	epochSeconds,
	fetchNestingWorkshop,
	formatEmoji,
	grandmaSchedule,
	internationalSpaceStationDates,
	KINGDOM,
	MAINTENANCE_PERIODS,
	meteorShowerSchedule,
	NEW_YEAR_FIREWORKS_PERIODS,
	newYearFireworksSchedule,
	nestingWorkshopPropsTextDisplay,
	nextDailyReset,
	nextEyeOfEden,
	nextNestingWorkshop,
	nextPassage,
	nineColouredDeerSchedule,
	occurrencesForDay,
	pollutedGeyserSchedule,
	projectorOfMemoriesSchedule,
	RADIANCE_EVENTS,
	resolveNestingWorkshopItems,
	returningSpiritsSchedule,
	SCHEDULES,
	ScheduleType,
	type ScheduleOccurrence,
	type ScheduleTypes,
	shardEruption,
	shardEruptionInformationString,
	shardEruptionSchedule,
	shardEruptionTimestampString,
	skyCurrentSeason,
	skyNotEndedEvents,
	skyNow,
	skyUpcomingSeason,
	TIME_ZONE,
	TREASURE_CANDLES_DOUBLE_CONFIGURATIONS,
	travellingSpiritSchedule,
	turtleSchedule,
	vaultEldersBlessingSchedule,
	ScheduleTypeToLocaleKey,
} from "@thatskyapplication/utility";
import database from "../database.js";
import { client } from "../discord.js";
import { SHARD_ERUPTION_URL } from "../utility/constants.js";
import { CustomId } from "../utility/custom-id.js";
import {
	CAPE_EMOJIS,
	DyeTypeToEmoji,
	EMOJIS,
	EVENT_EMOJIS,
	EventIdToEventTicketEmoji,
	MISCELLANEOUS_EMOJIS,
	SEASON_EMOJIS,
	SeasonIdToSeasonalEmoji,
	seasonalCandleEmoji,
	shardEruptionEmoji,
	SMALL_PLACEABLE_PROPS_EMOJIS,
} from "../utility/emojis.js";
import { isChatInputCommand } from "../utility/functions.js";

function dailyResetNext(now: Temporal.ZonedDateTime, locale: Locale) {
	const timestamp = epochSeconds(nextDailyReset(now));

	return t("schedule.timestamps", {
		lng: locale,
		ns: "features",
		timestamp1: `<t:${timestamp}:t>`,
		timestamp2: `<t:${timestamp}:R>`,
	});
}

function dailyResetDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const shard = shardEruption(now);

	const shardEruptionButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		style: ButtonStyle.Secondary,
		custom_id: CustomId.ScheduleDetailedBreakdownViewShardEruptions,
		label: t(ScheduleTypeToLocaleKey[ScheduleType.ShardEruption], { lng: locale }),
	};

	if (shard) {
		shardEruptionButton.emoji = shardEruptionEmoji(shard.strong);
	}

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-daily-reset-message", {
				lng: locale,
				ns: "features",
				time: dailyResetNext(now, locale),
			}),
		},
		{
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					style: ButtonStyle.Secondary,
					custom_id: CustomId.ScheduleDetailedBreakdownViewDailyGuides,
					label: t("daily-guides.name", {
						lng: locale,
						ns: "features",
					}),
					emoji: MISCELLANEOUS_EMOJIS.DailyGuides,
				},
				shardEruptionButton,
			],
		},
	];
}

function eyeOfEdenNext(now: Temporal.ZonedDateTime, locale: Locale) {
	const timestamp = epochSeconds(nextEyeOfEden(now));

	return t("schedule.timestamps", {
		lng: locale,
		ns: "features",
		timestamp1: `<t:${timestamp}:s>`,
		timestamp2: `<t:${timestamp}:R>`,
	});
}

function eyeOfEdenDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const shard = shardEruption(now);

	const shardEruptionButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		style: ButtonStyle.Secondary,
		custom_id: CustomId.ScheduleDetailedBreakdownViewShardEruptions,
		label: t(ScheduleTypeToLocaleKey[ScheduleType.ShardEruption], { lng: locale }),
	};

	if (shard) {
		shardEruptionButton.emoji = shardEruptionEmoji(shard.strong);
	}

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-eye-of-eden-message", {
				lng: locale,
				ns: "features",
				time: eyeOfEdenNext(now, locale),
			}),
		},
		{
			type: ComponentType.ActionRow,
			components: [shardEruptionButton],
		},
	];
}

const SCHEDULE_DEFINITIONS = new Map(SCHEDULES.map((schedule) => [schedule.type, schedule]));

function twoHourlyDetailedBreakdown(
	resolve: (date: Temporal.ZonedDateTime) => ScheduleOccurrence | null,
	minutes: number,
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const timestamps = occurrenceTimestamps(resolve, now);
	const startOfEvent = now.startOfDay().add({ minutes });
	const overview = occurrenceOverview(resolve, now);

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-two-hourly-message", {
				lng: locale,
				ns: "features",
				timestamp: `<t:${epochSeconds(startOfEvent)}:t>`,
				timestamps: timestamps.join(" "),
				status: overview.now
					? t("schedule.event-ongoing", { lng: locale, ns: "features" })
					: t("schedule.event-will-occur", {
							lng: locale,
							ns: "features",
							timestamp: overview.next,
						}),
			}),
		},
	];
}

function occurrenceTimestamps(
	resolve: (date: Temporal.ZonedDateTime) => ScheduleOccurrence | null,
	now: Temporal.ZonedDateTime,
	day = now,
	style: "t" | "f" = "t",
) {
	return occurrencesForDay(resolve, day).map(({ start, end }) => {
		const timestamp = `<t:${epochSeconds(start)}:${style}>`;

		return end && Temporal.ZonedDateTime.compare(now, end) >= 0 ? `~~${timestamp}~~` : timestamp;
	});
}

function occurrenceOverview(
	resolve: (date: Temporal.ZonedDateTime) => ScheduleOccurrence | null,
	date: Temporal.ZonedDateTime,
) {
	const schedule = resolve(date)!;

	return {
		now: schedule.active,
		next: `<t:${epochSeconds(schedule.start)}:R>`,
	};
}

function scheduleOverviewRow(
	type: ScheduleTypes,
	date: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer {
	const occurrence = SCHEDULE_DEFINITIONS.get(type)?.resolve(date) ?? null;

	return {
		type: ComponentType.TextDisplay,
		content: t("schedule.overview", {
			lng: locale,
			ns: "features",
			type: t(ScheduleTypeToLocaleKey[type], { lng: locale }),
			details: occurrence?.active
				? t("schedule.overview-available", {
						lng: locale,
						ns: "features",
						emoji: formatEmoji(MISCELLANEOUS_EMOJIS.Yes),
					})
				: t("schedule.overview-next-available-timestamp", {
						lng: locale,
						ns: "features",
						timestamp: occurrence ? `<t:${epochSeconds(occurrence.start)}:R>` : "",
					}),
		}),
	};
}

function internationalSpaceStationDetailedBreakdown(
	date: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const result = [];

	for (const internationalSpaceStationDate of internationalSpaceStationDates(date)) {
		const issDateUnix = epochSeconds(internationalSpaceStationDate);

		let string = t("schedule.timestamps", {
			lng: locale,
			ns: "features",
			timestamp1: `<t:${issDateUnix}:f>`,
			timestamp2: `<t:${issDateUnix}:R>`,
		});

		if (epochSeconds(date) > issDateUnix) {
			string = `~~${string}~~`;
		}

		result.push(`- ${string}`);
	}

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-international-space-station-message", {
				lng: locale,
				ns: "features",
				result: result.join("\n"),
			}),
		},
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-international-space-station-requires", {
				lng: locale,
				ns: "features",
				emoji1: formatEmoji(CAPE_EMOJIS.Cape02),
				emoji2: formatEmoji(CAPE_EMOJIS.Cape15),
			}),
		},
	];
}

function radianceEventOverview(date: Temporal.ZonedDateTime) {
	return RADIANCE_EVENTS.filter(({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0).map(
		(radianceEvent) => ({
			now: Temporal.ZonedDateTime.compare(date, radianceEvent.start) >= 0,
			next: `<t:${epochSeconds(radianceEvent.start)}:R>`,
			dyeEmojis: radianceEvent.dyes.map((dye) => formatEmoji(DyeTypeToEmoji[dye])).join(""),
		}),
	);
}

function doubleHeartEventOverview(date: Temporal.ZonedDateTime) {
	return DOUBLE_HEART_EVENTS.filter(({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0).map(
		(doubleHeartEvent) => ({
			now: Temporal.ZonedDateTime.compare(date, doubleHeartEvent.start) >= 0,
			next: `<t:${epochSeconds(doubleHeartEvent.start)}:R>`,
			end: `<t:${epochSeconds(doubleHeartEvent.end)}:R>`,
		}),
	);
}

function doubleSeasonalLightOverview(date: Temporal.ZonedDateTime) {
	const doubleSeasonalLightEvents: {
		now: boolean;
		next: string;
		end: string;
		seasonalCandleEmoji: string;
	}[] = [];

	for (const season of [skyCurrentSeason(date), skyUpcomingSeason(date)]) {
		if (!season) {
			continue;
		}

		const candleEmoji = formatEmoji(seasonalCandleEmoji(season.id));

		for (const doubleSeasonalLight of season.doubleSeasonalLight?.dates ?? []) {
			if (Temporal.ZonedDateTime.compare(doubleSeasonalLight.end, date) <= 0) {
				continue;
			}

			doubleSeasonalLightEvents.push({
				now: Temporal.ZonedDateTime.compare(date, doubleSeasonalLight.start) >= 0,
				next: `<t:${epochSeconds(doubleSeasonalLight.start)}:R>`,
				end: `<t:${epochSeconds(doubleSeasonalLight.end)}:R>`,
				seasonalCandleEmoji: candleEmoji,
			});
		}
	}

	return doubleSeasonalLightEvents;
}

function doubleTreasureCandleOverview(date: Temporal.ZonedDateTime) {
	return TREASURE_CANDLES_DOUBLE_CONFIGURATIONS.filter(
		({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0,
	).map((doubleTreasureCandleEvent) => ({
		now: Temporal.ZonedDateTime.compare(date, doubleTreasureCandleEvent.start) >= 0,
		next: `<t:${epochSeconds(doubleTreasureCandleEvent.start)}:R>`,
		end: `<t:${epochSeconds(doubleTreasureCandleEvent.end)}:R>`,
	}));
}

function radianceEventDetailedBreakdown(
	date: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const upcoming = RADIANCE_EVENTS.filter(
		({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0,
	);

	const result =
		upcoming.length > 0
			? upcoming
					.map(({ start, end, dyes }) => {
						const range = t("time-range", {
							lng: locale,
							ns: "general",
							start: `<t:${epochSeconds(start)}:s>`,
							end: `<t:${epochSeconds(end)}:s>`,
						});

						const line = t("schedule.detailed-breakdown-radiance-event", {
							lng: locale,
							ns: "features",
							range,
							dyes: dyes.map((dye) => formatEmoji(DyeTypeToEmoji[dye])).join(""),
						});

						return upcoming.length > 1 ? `- ${line}` : line;
					})
					.join("\n")
			: t("schedule.detailed-breakdown-nothing-planned", { lng: locale, ns: "features" });

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-radiance-message", {
				lng: locale,
				ns: "features",
				result,
			}),
		},
	];
}

function eventOverview(date: Temporal.ZonedDateTime, locale: Locale) {
	return skyNotEndedEvents(date).map(({ id, name, start, end, endUnconfirmed }) => {
		const eventName = t(name, { lng: locale, ns: "general" });
		const eventTicketEmoji = EventIdToEventTicketEmoji[id];

		return {
			now: Temporal.ZonedDateTime.compare(date, start) >= 0,
			event: `${eventTicketEmoji ? `${formatEmoji(eventTicketEmoji)} ` : ""}[${eventName}](${t(`event-wiki.${id}`, { lng: locale, ns: "general" })})`,
			start: `<t:${epochSeconds(start)}:R>`,
			end: `<t:${epochSeconds(end)}:R>`,
			endUnconfirmed,
		};
	});
}

function seasonOverview(date: Temporal.ZonedDateTime, locale: Locale) {
	const seasons: { now: boolean; season: string; start: string; end: string }[] = [];

	for (const season of [skyCurrentSeason(date), skyUpcomingSeason(date)]) {
		if (season) {
			const seasonName = t(`seasons.${season.id}`, { lng: locale, ns: "general" });
			const seasonEmoji = SeasonIdToSeasonalEmoji[season.id];

			seasons.push({
				now: Temporal.ZonedDateTime.compare(date, season.start) >= 0,
				season: `${seasonEmoji ? `${formatEmoji(seasonEmoji)} ` : ""}[${seasonName}](${t(`season-wiki.${season.id}`, { lng: locale, ns: "general" })})`,
				start: `<t:${epochSeconds(season.start)}:R>`,
				end: `<t:${epochSeconds(season.end)}:R>`,
			});
		}
	}

	return seasons;
}

function travellingSpiritOverview(now: Temporal.ZonedDateTime, locale: Locale) {
	const schedule = travellingSpiritSchedule(now);

	return {
		now: schedule.visit
			? t(`spirits.${schedule.visit.spiritId}`, { lng: locale, ns: "general" })
			: (false as const),
		next: `<t:${epochSeconds(schedule.start)}:R>`,
	};
}

function travellingSpiritDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const { visit, start } = travellingSpiritSchedule(now);
	const nextArrival = epochSeconds(start);

	const travellingSpiritButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		style: ButtonStyle.Secondary,
		custom_id: `${CustomId.ScheduleDetailedBreakdownViewSpirit}§${visit?.spiritId}`,
	};

	if (visit?.spiritId === undefined) {
		travellingSpiritButton.label = t(
			"schedule.detailed-breakdown-travelling-spirit-view-spirit-button-label",
			{ lng: locale, ns: "features" },
		);

		travellingSpiritButton.disabled = true;
	} else {
		travellingSpiritButton.label = t(`spirits.${visit.spiritId}`, { lng: locale, ns: "general" });
		const emoji = SeasonIdToSeasonalEmoji[KINGDOM.seasonOf(visit.spiritId)!.id];

		if (emoji) {
			travellingSpiritButton.emoji = emoji;
		}
	}

	return [
		{
			type: ComponentType.TextDisplay,
			content: visit
				? t("schedule.detailed-breakdown-travelling-spirit-message-now", {
						lng: locale,
						ns: "features",
						spirit: t(`spirits.${visit.spiritId}`, { lng: locale, ns: "general" }),
						timestamp: `<t:${epochSeconds(visit.end)}:R>`,
					})
				: t("schedule.detailed-breakdown-travelling-spirit-message-none", {
						lng: locale,
						ns: "features",
						timestamp: `<t:${nextArrival}:R>`,
					}),
		},
		{
			type: ComponentType.ActionRow,
			components: [
				travellingSpiritButton,
				{
					type: ComponentType.Button,
					style: ButtonStyle.Secondary,
					custom_id: CustomId.ScheduleDetailedBreakdownViewSpiritHistory,
					emoji: MISCELLANEOUS_EMOJIS.Spirits,
					label: t("schedule.detailed-breakdown-travelling-spirit-history-button-label", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		},
	];
}

function returningSpiritsDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const visits = returningSpiritsSchedule(now);
	let content: string;

	if (visits.length > 0) {
		content = visits
			.map((visit) => {
				const spirits = visit.spiritIds
					.map((spiritId) => `- ${spiritWikiMarkdownLink(spiritId, { locale, t })}`)
					.join("\n");

				return visit.active
					? t("schedule.detailed-breakdown-returning-spirits-message-now", {
							lng: locale,
							ns: "features",
							spirits,
							timestamp: `<t:${epochSeconds(visit.end)}:s> (<t:${epochSeconds(visit.end)}:R>)`,
						})
					: t("schedule.detailed-breakdown-returning-spirits-message-future", {
							lng: locale,
							ns: "features",
							spirits,
							start: `<t:${epochSeconds(visit.start)}:s> (<t:${epochSeconds(visit.start)}:R>)`,
							end: `<t:${epochSeconds(visit.end)}:s> (<t:${epochSeconds(visit.end)}:R>)`,
						});
			})
			.join("\n\n");
	} else {
		content = t("schedule.detailed-breakdown-returning-spirits-message-none", {
			lng: locale,
			ns: "features",
		});
	}

	return [{ type: ComponentType.TextDisplay, content }];
}

function shardEruptionOverview(now: Temporal.ZonedDateTime) {
	const schedule = shardEruptionSchedule(now);

	return {
		now: schedule.active,
		next: `<t:${epochSeconds(schedule.start)}:R>`,
	};
}

function shardEruptionDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const shard = shardEruption(now);
	let status: string;

	if (shard) {
		const formatting = { emojis: EMOJIS, locale, t: getFixedT(locale) };

		const timestamps = shard.timestamps.map(
			(timestamp) => `- ${shardEruptionTimestampString({ now, timestamp }, formatting)}`,
		);

		status = `${shardEruptionInformationString(shard, formatting)}\n${timestamps.join("\n")}`;
	} else {
		const shardOverview = shardEruptionOverview(now);

		status = t("schedule.detailed-breakdown-shard-eruptions-upcoming", {
			lng: locale,
			ns: "features",
			timestamp: shardOverview.next,
		});
	}

	const shardEruptionButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		style: ButtonStyle.Secondary,
		custom_id: CustomId.ScheduleDetailedBreakdownViewShardEruptions,
		label: t("schedule.detailed-breakdown-shard-eruptions-view", { lng: locale, ns: "features" }),
	};

	if (shard) {
		shardEruptionButton.emoji = shardEruptionEmoji(shard.strong);
	}

	return [
		{
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Link,
				url: SHARD_ERUPTION_URL,
				label: t("website", { lng: locale, ns: "general" }),
			},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: t("schedule.detailed-breakdown-shard-eruptions-message", {
						lng: locale,
						ns: "features",
						status,
					}),
				},
			],
		},
		{
			type: ComponentType.ActionRow,
			components: [shardEruptionButton],
		},
	];
}

function dreamsSkaterDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const { dayOfWeek } = now;
	const timestamps = occurrenceTimestamps(dreamsSkaterSchedule, now);

	const startOfDay = now.startOfDay().add({
		days: dayOfWeek !== 5 && dayOfWeek !== 6 && dayOfWeek !== 7 ? 5 - dayOfWeek : 0,
	});

	const startOfEvent = startOfDay.add({ hours: 1 });

	const dreamsSkater = occurrenceOverview(dreamsSkaterSchedule, now);

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-dreams-skater-message", {
				lng: locale,
				ns: "features",
				timestamp: `<t:${epochSeconds(startOfEvent)}:t>`,
				timestamps: timestamps.join(" "),
				status: dreamsSkater.now
					? t("schedule.event-ongoing", { lng: locale, ns: "features" })
					: t("schedule.event-will-occur", {
							lng: locale,
							ns: "features",
							timestamp: dreamsSkater.next,
						}),
			}),
		},
	];
}

function auroraDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const timestamps = occurrenceTimestamps(auroraSchedule, now);
	const startOfDay = now.startOfDay();
	const startOfEvent = startOfDay.add({ minutes: 10 });

	const aurora = occurrenceOverview(auroraSchedule, now);

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-aurora-message", {
				lng: locale,
				ns: "features",
				timestamp: `<t:${epochSeconds(startOfEvent)}:t>`,
				timestamps: timestamps.join(" "),
				status: aurora.now
					? t("schedule.event-ongoing", { lng: locale, ns: "features" })
					: t("schedule.event-will-occur", {
							lng: locale,
							ns: "features",
							timestamp: aurora.next,
						}),
			}),
		},
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-requires", {
				lng: locale,
				ns: "features",
				emoji: formatEmoji(CAPE_EMOJIS.Cape96),
			}),
		},
	];
}

function passageNext(date: Temporal.ZonedDateTime) {
	return `<t:${epochSeconds(nextPassage(date)!)}:R>`;
}

function passageDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const timestamps = [];
	const startOfDay = now.startOfDay();
	const tomorrow = startOfDay.add({ days: 1 });

	for (
		let start = startOfDay;
		Temporal.ZonedDateTime.compare(start, tomorrow) < 0;
		start = start.add({ minutes: 15 })
	) {
		let string = `<t:${epochSeconds(start)}:t>`;

		if (Temporal.ZonedDateTime.compare(now, start) >= 0) {
			string = `~~${string}~~`;
		}

		timestamps.push(string);
	}

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-passage-message", {
				lng: locale,
				ns: "features",
				timestamp: `<t:${epochSeconds(startOfDay)}:t>`,
				timestamps: timestamps.join(" "),
				status: t("schedule.event-will-occur", {
					lng: locale,
					ns: "features",
					timestamp: passageNext(now),
				}),
			}),
		},
	];
}

function aviarysFireworkFestivalDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const startOfDay = aviarysFireworkFestivalSchedule(now)!.start.startOfDay();

	const timestamps = occurrenceTimestamps(
		aviarysFireworkFestivalSchedule,
		now,
		startOfDay,
		"f",
	).map((timestamp) => `- ${timestamp}`);

	const aviarysFireworkFestival = occurrenceOverview(aviarysFireworkFestivalSchedule, now);

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-aviarys-firework-festival-message", {
				lng: locale,
				ns: "features",
				timestamp: `<t:${epochSeconds(aviarysFireworkFestivalSchedule(startOfDay)!.start)}:f>`,
				timestamps: timestamps.join("\n"),
				status: aviarysFireworkFestival.now
					? t("schedule.event-ongoing", { lng: locale, ns: "features" })
					: t("schedule.event-will-occur", {
							lng: locale,
							ns: "features",
							timestamp: aviarysFireworkFestival.next,
						}),
			}),
		},
	];
}

function meteorShowerOverview(date: Temporal.ZonedDateTime) {
	const schedule = meteorShowerSchedule(date);

	if (!schedule) {
		return null;
	}

	return {
		now: schedule.active,
		next: `<t:${epochSeconds(schedule.start)}:R>`,
	};
}

function meteorShowerDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const meteorShower = meteorShowerOverview(now);

	if (!meteorShower) {
		return [
			{
				type: ComponentType.TextDisplay,
				content: t("schedule.detailed-breakdown-meteor-shower-message-unavailable", {
					lng: locale,
					ns: "features",
				}),
			},
		];
	}

	const timestamps = [];
	const startOfDay = now.startOfDay();
	const startOfEvent = startOfDay.add({ minutes: 15 });
	const tomorrow = startOfDay.add({ days: 1 });

	for (
		let start = startOfDay.add({ minutes: 5 });
		Temporal.ZonedDateTime.compare(start, tomorrow) < 0;
		start = start.add({ minutes: 30 })
	) {
		let string = `<t:${epochSeconds(start)}:t>`;

		if (Temporal.ZonedDateTime.compare(now, start.add({ minutes: 10 })) >= 0) {
			string = `~~${string}~~`;
		}

		timestamps.push(string);
	}

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-meteor-shower-message", {
				lng: locale,
				ns: "features",
				timestamp1: `<t:${epochSeconds(startOfEvent)}:t>`,
				timestamp2: `<t:${epochSeconds(startOfDay.add({ minutes: 35 }))}:t>`,
				timestamps: timestamps.join(" "),
				status: meteorShower.now
					? t("schedule.event-ongoing", { lng: locale, ns: "features" })
					: t("schedule.event-will-occur", {
							lng: locale,
							ns: "features",
							timestamp: meteorShower.next,
						}),
			}),
		},
	];
}

function newYearFireworksDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const period = NEW_YEAR_FIREWORKS_PERIODS.find(
		({ end }) => Temporal.ZonedDateTime.compare(now, end) < 0,
	);

	const newYearFireworks = newYearFireworksSchedule(now);

	if (!period || !newYearFireworks) {
		return [
			{
				type: ComponentType.TextDisplay,
				content: t("schedule.detailed-breakdown-new-year-fireworks-message-unavailable", {
					lng: locale,
					ns: "features",
				}),
			},
		];
	}

	const timestamps = [];
	let lastShow = period.start;

	for (
		let show = newYearFireworksSchedule(period.start);
		show && Temporal.ZonedDateTime.compare(show.start, period.end) < 0;
		show = newYearFireworksSchedule(show.end)
	) {
		const timestamp = `<t:${epochSeconds(show.start)}:t>`;

		timestamps.push(
			Temporal.ZonedDateTime.compare(now, show.end) >= 0 ? `~~${timestamp}~~` : timestamp,
		);

		lastShow = show.start;
	}

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-new-year-fireworks-message", {
				lng: locale,
				ns: "features",
				timestamp1: `<t:${epochSeconds(period.start)}:f>`,
				timestamp2: `<t:${epochSeconds(lastShow)}:f>`,
				timestamps: timestamps.join(" "),
				status: newYearFireworks.active
					? t("schedule.event-ongoing", { lng: locale, ns: "features" })
					: t("schedule.event-will-occur", {
							lng: locale,
							ns: "features",
							timestamp: `<t:${epochSeconds(newYearFireworks.start)}:R>`,
						}),
			}),
		},
	];
}

function nineColouredDeerDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const startOfDay = now.startOfDay();
	const startOfEvent = nineColouredDeerSchedule(now)!.start;
	const nineColouredDeer = occurrenceOverview(nineColouredDeerSchedule, now);

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-nine-coloured-deer-message", {
				lng: locale,
				ns: "features",
				timestamp: `<t:${epochSeconds(startOfDay)}:t>`,
				timestamps: [
					`- ${t("schedule.detailed-breakdown-nine-coloured-deer-time-0", { lng: locale, ns: "features", timestamp: `<t:${epochSeconds(startOfEvent)}:t>` })}`,
					`- ${t("schedule.detailed-breakdown-nine-coloured-deer-time-120", { lng: locale, ns: "features", timestamp: `<t:${epochSeconds(startOfEvent.add({ minutes: 2 }))}:t>` })}`,
					`- ${t("schedule.detailed-breakdown-nine-coloured-deer-time-600", { lng: locale, ns: "features", timestamp: `<t:${epochSeconds(startOfEvent.add({ minutes: 10 }))}:t>` })}`,
					`- ${t("schedule.detailed-breakdown-nine-coloured-deer-time-720", { lng: locale, ns: "features", timestamp: `<t:${epochSeconds(startOfEvent.add({ minutes: 12 }))}:t>` })}`,
					`- ${t("schedule.detailed-breakdown-nine-coloured-deer-time-1200", { lng: locale, ns: "features", timestamp: `<t:${epochSeconds(startOfEvent.add({ minutes: 20 }))}:t>` })}`,
				].join("\n"),
				status: nineColouredDeer.now
					? t("schedule.event-ongoing", { lng: locale, ns: "features" })
					: t("schedule.event-will-occur", {
							lng: locale,
							ns: "features",
							timestamp: nineColouredDeer.next,
						}),
			}),
		},
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-requires", {
				lng: locale,
				ns: "features",
				emoji: formatEmoji(CAPE_EMOJIS.Cape125),
			}),
		},
	];
}

function nestingWorkshopNext(now: Temporal.ZonedDateTime, locale: Locale) {
	const timestamp = epochSeconds(nextNestingWorkshop(now)!);

	return t("schedule.timestamps", {
		lng: locale,
		ns: "features",
		timestamp1: `<t:${timestamp}:s>`,
		timestamp2: `<t:${timestamp}:R>`,
	});
}

async function nestingWorkshopDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): Promise<APIComponentInContainer[]> {
	const nestingWorkshopPacket = await fetchNestingWorkshop(database, now.toPlainDate());

	const props = resolveNestingWorkshopItems(nestingWorkshopPacket?.cosmetics ?? []);

	const components: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-nesting-workshop-message", {
				lng: locale,
				ns: "features",
				timestamp: nestingWorkshopNext(now, locale),
			}),
		},
	];

	if (props.length > 0) {
		components.push(
			nestingWorkshopPropsTextDisplay(t("this-week", { lng: locale, ns: "general" }), props, {
				emojis: EMOJIS,
				locale,
				t: getFixedT(locale),
			}),
		);
	}

	return components;
}

function vaultEldersBlessingDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const timestamps = [];
	const startOfDay = now.startOfDay();
	const tomorrow = startOfDay.add({ days: 1 });

	for (
		let start = startOfDay;
		Temporal.ZonedDateTime.compare(start, tomorrow) < 0;
		start = start.add({ minutes: 20 })
	) {
		let string = `<t:${epochSeconds(start)}:t>`;

		if (Temporal.ZonedDateTime.compare(now, start.add({ minutes: 1 })) >= 0) {
			string = `~~${string}~~`;
		}

		timestamps.push(string);
	}

	const vaultEldersBlessing = occurrenceOverview(vaultEldersBlessingSchedule, now);

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-vault-elders-blessing-message", {
				lng: locale,
				ns: "features",
				timestamp: `<t:${epochSeconds(startOfDay)}:t>`,
				timestamps: timestamps.join(" "),
				status: vaultEldersBlessing.now
					? t("schedule.event-ongoing", { lng: locale, ns: "features" })
					: t("schedule.event-will-occur", {
							lng: locale,
							ns: "features",
							timestamp: vaultEldersBlessing.next,
						}),
			}),
		},
	];
}

function projectorOfMemoriesDetailedBreakdown(
	now: Temporal.ZonedDateTime,
	locale: Locale,
): APIComponentInContainer[] {
	const timestamps = occurrenceTimestamps(projectorOfMemoriesSchedule, now);
	const startOfDay = now.startOfDay();

	const projectorOfMemories = occurrenceOverview(projectorOfMemoriesSchedule, now);

	return [
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-projector-of-memories-message", {
				lng: locale,
				ns: "features",
				timestamp: `<t:${epochSeconds(startOfDay)}:t>`,
				timestamps: timestamps.join(" "),
				status: projectorOfMemories.now
					? t("schedule.event-ongoing", { lng: locale, ns: "features" })
					: t("schedule.event-will-occur", {
							lng: locale,
							ns: "features",
							timestamp: projectorOfMemories.next,
						}),
			}),
		},
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.detailed-breakdown-requires", {
				lng: locale,
				ns: "features",
				emoji: formatEmoji(SMALL_PLACEABLE_PROPS_EMOJIS.SmallPlaceableProp100),
			}),
		},
	];
}

interface ScheduleOverviewOptions {
	ephemeral?: boolean;
}

export async function scheduleOverview(
	interaction: APIChatInputApplicationCommandInteraction | APIMessageComponentButtonInteraction,
	{ ephemeral }: ScheduleOverviewOptions = {},
) {
	const { locale } = interaction;
	const now = skyNow();
	const startOfDay = now.startOfDay();
	const radianceEvents = radianceEventOverview(now);
	const doubleHeartEvents = doubleHeartEventOverview(now);
	const doubleSeasonalLightEvents = doubleSeasonalLightOverview(now);
	const doubleTreasureCandleEvents = doubleTreasureCandleOverview(now);
	const events = eventOverview(now, locale);
	const seasons = seasonOverview(now, locale);
	const travellingSpirit = travellingSpiritOverview(startOfDay, locale);
	const returningSpirits = returningSpiritsSchedule(now);
	const shardEruption = shardEruptionOverview(now);
	const meteorShower = meteorShowerOverview(now);
	const newYearFireworks = newYearFireworksSchedule(now);
	let flags = MessageFlags.IsComponentsV2;

	if (ephemeral) {
		flags |= MessageFlags.Ephemeral;
	}

	const firstContainerComponents: APIComponentInContainer[] = [];
	const activeMaintenance = MAINTENANCE_PERIODS.find(
		(maintenance) => Temporal.ZonedDateTime.compare(maintenance.end, now) > 0,
	);

	if (activeMaintenance) {
		firstContainerComponents.push({
			type: ComponentType.TextDisplay,
			content: t("schedule.overview", {
				lng: locale,
				ns: "features",
				type: t(ScheduleTypeToLocaleKey[ScheduleType.Maintenance], { lng: locale }),
				details:
					Temporal.ZonedDateTime.compare(activeMaintenance.start, now) <= 0
						? `${formatEmoji(MISCELLANEOUS_EMOJIS.Warning)} ${t("time-range", {
								lng: locale,
								ns: "general",
								start: `<t:${epochSeconds(activeMaintenance.start)}:t>`,
								end: `<t:${epochSeconds(activeMaintenance.end)}:t>`,
							})}`
						: t("schedule.overview-next-available-timestamp", {
								lng: locale,
								ns: "features",
								timestamp: `<t:${epochSeconds(activeMaintenance.start)}:R>`,
							}),
			}),
		});
	}

	const today = now.toPlainDate();
	const upcomingUpdate = upcomingPatchNote(today.toString());

	if (upcomingUpdate) {
		const date = Temporal.PlainDate.from(upcomingUpdate.date);

		firstContainerComponents.push({
			type: ComponentType.TextDisplay,
			content: t("schedule.overview", {
				lng: locale,
				ns: "features",
				type: t("schedule.update-version", {
					lng: locale,
					ns: "features",
					version: patchNoteVersion(upcomingUpdate.identifier),
				}),
				details: date.equals(today)
					? t("today", { lng: locale, ns: "general" })
					: t("schedule.overview-next-timestamp", {
							lng: locale,
							ns: "features",
							timestamp: `<t:${epochSeconds(date.toZonedDateTime(TIME_ZONE))}:R>`,
						}),
			}),
		});
	}

	firstContainerComponents.push(
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.overview", {
				lng: locale,
				ns: "features",
				type: t(ScheduleTypeToLocaleKey[ScheduleType.DailyReset], { lng: locale }),
				details: dailyResetNext(now, locale),
			}),
		},
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.overview", {
				lng: locale,
				ns: "features",
				type: t(ScheduleTypeToLocaleKey[ScheduleType.EyeOfEden], { lng: locale }),
				details: eyeOfEdenNext(now, locale),
			}),
		},
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.overview", {
				lng: locale,
				ns: "features",
				type: t(ScheduleTypeToLocaleKey[ScheduleType.ShardEruption], { lng: locale }),
				details: shardEruption.now
					? t("schedule.overview-available", {
							lng: locale,
							ns: "features",
							emoji: formatEmoji(MISCELLANEOUS_EMOJIS.Yes),
						})
					: t("schedule.overview-next-available-timestamp", {
							lng: locale,
							ns: "features",
							timestamp: shardEruption.next,
						}),
			}),
		},
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.overview", {
				lng: locale,
				ns: "features",
				type: t(ScheduleTypeToLocaleKey[ScheduleType.TravellingSpirit], { lng: locale }),
				details: travellingSpirit.now
					? `${formatEmoji(MISCELLANEOUS_EMOJIS.Yes)} ${travellingSpirit.now}`
					: t("schedule.overview-next-available-timestamp", {
							lng: locale,
							ns: "features",
							timestamp: travellingSpirit.next,
						}),
			}),
		},
		...returningSpirits.map(
			(visit) =>
				({
					type: ComponentType.TextDisplay,
					content: t("schedule.overview", {
						lng: locale,
						ns: "features",
						type: t(ScheduleTypeToLocaleKey[ScheduleType.ReturningSpirits], { lng: locale }),
						details: visit.active
							? t("schedule.overview-ends-timestamp", {
									lng: locale,
									ns: "features",
									timestamp: `<t:${epochSeconds(visit.end)}:R>`,
								})
							: t("schedule.overview-next-available-timestamp", {
									lng: locale,
									ns: "features",
									timestamp: `<t:${epochSeconds(visit.start)}:R>`,
								}),
					}),
				}) satisfies APITextDisplayComponent,
		),
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.overview", {
				lng: locale,
				ns: "features",
				type: t(ScheduleTypeToLocaleKey[ScheduleType.NestingWorkshop], { lng: locale }),
				details: nestingWorkshopNext(now, locale),
			}),
		},
		scheduleOverviewRow(ScheduleType.AviarysFireworkFestival, now, locale),
		scheduleOverviewRow(ScheduleType.InternationalSpaceStation, startOfDay, locale),
	);

	if (radianceEvents.length > 0) {
		firstContainerComponents.push({
			type: ComponentType.TextDisplay,
			content: radianceEvents
				.map((radianceEvent) =>
					t("schedule.overview", {
						lng: locale,
						ns: "features",
						type: t(ScheduleTypeToLocaleKey[ScheduleType.RadianceEvent], { lng: locale }),
						details: radianceEvent.now
							? `${t("schedule.overview-available", {
									lng: locale,
									ns: "features",
									emoji: formatEmoji(MISCELLANEOUS_EMOJIS.Yes),
								})} ${radianceEvent.dyeEmojis}`
							: `${t("schedule.overview-next-available-timestamp", {
									lng: locale,
									ns: "features",
									timestamp: radianceEvent.next,
								})} ${radianceEvent.dyeEmojis}`,
					}),
				)
				.join("\n"),
		});
	}

	if (doubleHeartEvents.length > 0) {
		firstContainerComponents.push({
			type: ComponentType.TextDisplay,
			content: doubleHeartEvents
				.map((doubleHeartEvent) =>
					t("schedule.overview", {
						lng: locale,
						ns: "features",
						type: t("event-names.double-hearts", { lng: locale, ns: "general" }),
						details: doubleHeartEvent.now
							? t("schedule.overview-ends-timestamp", {
									lng: locale,
									ns: "features",
									timestamp: doubleHeartEvent.end,
								})
							: t("schedule.overview-next-available-timestamp", {
									lng: locale,
									ns: "features",
									timestamp: doubleHeartEvent.next,
								}),
					}),
				)
				.join("\n"),
		});
	}

	if (doubleTreasureCandleEvents.length > 0) {
		firstContainerComponents.push({
			type: ComponentType.TextDisplay,
			content: doubleTreasureCandleEvents
				.map((doubleTreasureCandleEvent) =>
					t("schedule.overview", {
						lng: locale,
						ns: "features",
						type: t("event-names.double-treasure-candles", { lng: locale, ns: "general" }),
						details: doubleTreasureCandleEvent.now
							? t("schedule.overview-ends-timestamp", {
									lng: locale,
									ns: "features",
									timestamp: doubleTreasureCandleEvent.end,
								})
							: t("schedule.overview-next-available-timestamp", {
									lng: locale,
									ns: "features",
									timestamp: doubleTreasureCandleEvent.next,
								}),
					}),
				)
				.join("\n"),
		});
	}

	if (doubleSeasonalLightEvents.length > 0) {
		firstContainerComponents.push({
			type: ComponentType.TextDisplay,
			content: doubleSeasonalLightEvents
				.map((doubleSeasonalLightEvent) =>
					t("schedule.overview", {
						lng: locale,
						ns: "features",
						type: t("event-names.double-seasonal-light", { lng: locale, ns: "general" }),
						details: doubleSeasonalLightEvent.now
							? `${doubleSeasonalLightEvent.seasonalCandleEmoji} ${t(
									"schedule.overview-ends-timestamp",
									{
										lng: locale,
										ns: "features",
										timestamp: doubleSeasonalLightEvent.end,
									},
								)}`
							: `${doubleSeasonalLightEvent.seasonalCandleEmoji} ${t(
									"schedule.overview-next-available-timestamp",
									{
										lng: locale,
										ns: "features",
										timestamp: doubleSeasonalLightEvent.next,
									},
								)}`,
					}),
				)
				.join("\n"),
		});
	}

	if (seasons.length > 0) {
		firstContainerComponents.push({
			type: ComponentType.TextDisplay,
			content: seasons
				.map((season) =>
					t("schedule.overview", {
						lng: locale,
						ns: "features",
						type: t(ScheduleTypeToLocaleKey[ScheduleType.Season], { lng: locale }),
						details: `${season.season}: ${
							season.now
								? t("schedule.overview-ends-timestamp", {
										lng: locale,
										ns: "features",
										timestamp: season.end,
									})
								: t("schedule.overview-next-available-timestamp", {
										lng: locale,
										ns: "features",
										timestamp: season.start,
									})
						}`,
					}),
				)
				.join("\n"),
		});
	}

	if (events.length > 0) {
		firstContainerComponents.push({
			type: ComponentType.TextDisplay,
			content: events
				.map((event) =>
					t("schedule.overview", {
						lng: locale,
						ns: "features",
						type: t(ScheduleTypeToLocaleKey[ScheduleType.Events], { lng: locale }),
						details: `${event.event}: ${
							event.now
								? event.endUnconfirmed
									? t("end-unconfirmed", { lng: locale, ns: "general" })
									: t("schedule.overview-ends-timestamp", {
											lng: locale,
											ns: "features",
											timestamp: event.end,
										})
								: t("schedule.overview-next-available-timestamp", {
										lng: locale,
										ns: "features",
										timestamp: event.start,
									})
						}`,
					}),
				)
				.join("\n"),
		});
	}

	const secondContainerComponents: APIComponentInContainer[] = [
		scheduleOverviewRow(ScheduleType.PollutedGeyser, now, locale),
		scheduleOverviewRow(ScheduleType.Grandma, now, locale),
		scheduleOverviewRow(ScheduleType.Turtle, now, locale),
		scheduleOverviewRow(ScheduleType.AURORA, now, locale),
		scheduleOverviewRow(ScheduleType.DreamsSkater, now, locale),
	];

	if (meteorShower) {
		secondContainerComponents.push({
			type: ComponentType.TextDisplay,
			content: t("schedule.overview", {
				lng: locale,
				ns: "features",
				type: t(ScheduleTypeToLocaleKey[ScheduleType.MeteorShower], { lng: locale }),
				details: meteorShower.now
					? t("schedule.overview-available", {
							lng: locale,
							ns: "features",
							emoji: formatEmoji(MISCELLANEOUS_EMOJIS.Yes),
						})
					: t("schedule.overview-next-available-timestamp", {
							lng: locale,
							ns: "features",
							timestamp: meteorShower.next,
						}),
			}),
		});
	}

	if (newYearFireworks) {
		secondContainerComponents.push(scheduleOverviewRow(ScheduleType.NewYearFireworks, now, locale));
	}

	secondContainerComponents.push(
		scheduleOverviewRow(ScheduleType.VaultEldersBlessing, now, locale),
		{
			type: ComponentType.TextDisplay,
			content: t("schedule.overview", {
				lng: locale,
				ns: "features",
				type: t(ScheduleTypeToLocaleKey[ScheduleType.Passage], { lng: locale }),
				details: t("schedule.overview-next-available-timestamp", {
					lng: locale,
					ns: "features",
					timestamp: passageNext(now),
				}),
			}),
		},
		scheduleOverviewRow(ScheduleType.NineColouredDeer, now, locale),
		scheduleOverviewRow(ScheduleType.ProjectorOfMemories, now, locale),
	);

	const options: APISelectMenuOption[] = [
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.DailyReset], { lng: locale }),
			value: ScheduleType.DailyReset.toString(),
			emoji: MISCELLANEOUS_EMOJIS.DailyReset,
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.EyeOfEden], { lng: locale }),
			value: ScheduleType.EyeOfEden.toString(),
			emoji: MISCELLANEOUS_EMOJIS.AscendedCandle,
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.ShardEruption], { lng: locale }),
			value: ScheduleType.ShardEruption.toString(),
			emoji: MISCELLANEOUS_EMOJIS.ShardEruptions,
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.TravellingSpirit], { lng: locale }),
			value: ScheduleType.TravellingSpirit.toString(),
			emoji: MISCELLANEOUS_EMOJIS.Spirits,
		},
		...(returningSpirits
			? [
					{
						label: t(ScheduleTypeToLocaleKey[ScheduleType.ReturningSpirits], { lng: locale }),
						value: ScheduleType.ReturningSpirits.toString(),
						emoji: MISCELLANEOUS_EMOJIS.Spirits,
					} satisfies APISelectMenuOption,
				]
			: []),
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.NestingWorkshop], { lng: locale }),
			value: ScheduleType.NestingWorkshop.toString(),
			emoji: SEASON_EMOJIS.Nesting,
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.AviarysFireworkFestival], { lng: locale }),
			value: ScheduleType.AviarysFireworkFestival.toString(),
			emoji: EVENT_EMOJIS.AviarysFireworkFestival,
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.InternationalSpaceStation], { lng: locale }),
			value: ScheduleType.InternationalSpaceStation.toString(),
		},
	];

	if (radianceEvents.length > 0) {
		options.push({
			label: t(ScheduleTypeToLocaleKey[ScheduleType.RadianceEvent], { lng: locale }),
			value: ScheduleType.RadianceEvent.toString(),
			emoji: MISCELLANEOUS_EMOJIS.Dye,
		});
	}

	options.push(
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.PollutedGeyser], { lng: locale }),
			value: ScheduleType.PollutedGeyser.toString(),
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.Grandma], { lng: locale }),
			value: ScheduleType.Grandma.toString(),
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.Turtle], { lng: locale }),
			value: ScheduleType.Turtle.toString(),
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.AURORA], { lng: locale }),
			value: ScheduleType.AURORA.toString(),
			emoji: CAPE_EMOJIS.Cape96,
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.DreamsSkater], { lng: locale }),
			value: ScheduleType.DreamsSkater.toString(),
			emoji: SEASON_EMOJIS.Dreams,
		},
	);

	if (meteorShower) {
		options.push({
			label: t(ScheduleTypeToLocaleKey[ScheduleType.MeteorShower], { lng: locale }),
			value: ScheduleType.MeteorShower.toString(),
			emoji: EVENT_EMOJIS.Love,
		});
	}

	if (newYearFireworks) {
		options.push({
			label: t(ScheduleTypeToLocaleKey[ScheduleType.NewYearFireworks], { lng: locale }),
			value: ScheduleType.NewYearFireworks.toString(),
		});
	}

	options.push(
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.VaultEldersBlessing], { lng: locale }),
			value: ScheduleType.VaultEldersBlessing.toString(),
			emoji: CAPE_EMOJIS.Cape156,
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.Passage], { lng: locale }),
			value: ScheduleType.Passage.toString(),
			emoji: SEASON_EMOJIS.Passage,
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.NineColouredDeer], { lng: locale }),
			value: ScheduleType.NineColouredDeer.toString(),
			emoji: CAPE_EMOJIS.Cape125,
		},
		{
			label: t(ScheduleTypeToLocaleKey[ScheduleType.ProjectorOfMemories], { lng: locale }),
			value: ScheduleType.ProjectorOfMemories.toString(),
			emoji: SMALL_PLACEABLE_PROPS_EMOJIS.SmallPlaceableProp100,
		},
	);

	const response:
		| Parameters<InteractionsAPI["reply"]>[2]
		| Parameters<InteractionsAPI["updateMessage"]>[2] = {
		components: [
			{
				type: ComponentType.Container,
				components: firstContainerComponents,
			},
			{
				type: ComponentType.Container,
				components: secondContainerComponents,
			},
			{
				type: ComponentType.Container,
				components: [
					{
						type: ComponentType.TextDisplay,
						content: t("schedule.overview-detailed-breakdown-message", {
							lng: locale,
							ns: "features",
						}),
					},
					{
						type: ComponentType.ActionRow,
						components: [
							{
								type: ComponentType.StringSelect,
								custom_id: CustomId.ScheduleViewDetailedBreakdown,
								options,
								max_values: 1,
								min_values: 1,
								placeholder: t(
									"schedule.overview-detailed-breakdown-string-select-menu-placeholder",
									{
										lng: locale,
										ns: "features",
									},
								),
							},
						],
					},
				],
			},
		],
		flags,
	};

	await (isChatInputCommand(interaction)
		? client.api.interactions.reply(interaction.id, interaction.token, response)
		: client.api.interactions.updateMessage(interaction.id, interaction.token, response));
}

interface ScheduleDetailedBreakdownOptions {
	type: ScheduleTypes;
	reply?: boolean;
	ephemeral?: boolean;
}

export async function scheduleDetailedBreakdown(
	interaction: APIChatInputApplicationCommandInteraction | APIMessageComponentSelectMenuInteraction,
	{ type, reply, ephemeral }: ScheduleDetailedBreakdownOptions,
) {
	const { locale } = interaction;
	const now = skyNow();
	const startOfDay = now.startOfDay();
	let detailedBreakdown: APIComponentInContainer[];
	let wikiURL: string | undefined;

	switch (type) {
		case ScheduleType.DailyReset: {
			detailedBreakdown = dailyResetDetailedBreakdown(now, locale);
			break;
		}
		case ScheduleType.EyeOfEden: {
			detailedBreakdown = eyeOfEdenDetailedBreakdown(startOfDay, locale);
			break;
		}
		case ScheduleType.InternationalSpaceStation: {
			detailedBreakdown = internationalSpaceStationDetailedBreakdown(startOfDay, locale);
			wikiURL = t("schedule.detailed-breakdown-international-space-station-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.TravellingSpirit: {
			detailedBreakdown = travellingSpiritDetailedBreakdown(now, locale);
			break;
		}
		case ScheduleType.ReturningSpirits: {
			detailedBreakdown = returningSpiritsDetailedBreakdown(now, locale);
			wikiURL = t("schedule.detailed-breakdown-returning-spirits-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.PollutedGeyser: {
			detailedBreakdown = twoHourlyDetailedBreakdown(pollutedGeyserSchedule, 5, now, locale);
			wikiURL = t("schedule.detailed-breakdown-polluted-geyser-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.Grandma: {
			detailedBreakdown = twoHourlyDetailedBreakdown(grandmaSchedule, 35, now, locale);
			wikiURL = t("schedule.detailed-breakdown-grandma-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.Turtle: {
			detailedBreakdown = twoHourlyDetailedBreakdown(turtleSchedule, 50, now, locale);
			wikiURL = t("schedule.detailed-breakdown-turtle-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.ShardEruption: {
			detailedBreakdown = shardEruptionDetailedBreakdown(now, locale);
			break;
		}
		case ScheduleType.DreamsSkater: {
			detailedBreakdown = dreamsSkaterDetailedBreakdown(now, locale);
			wikiURL = t("schedule.detailed-breakdown-dreams-skater-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.AURORA: {
			detailedBreakdown = auroraDetailedBreakdown(now, locale);
			wikiURL = t("schedule.detailed-breakdown-aurora-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.Passage: {
			detailedBreakdown = passageDetailedBreakdown(now, locale);
			wikiURL = t("schedule.detailed-breakdown-passage-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.AviarysFireworkFestival: {
			detailedBreakdown = aviarysFireworkFestivalDetailedBreakdown(now, locale);
			wikiURL = t(`event-wiki.${EventId.AviarysFireworkFestival2023}`, {
				lng: locale,
				ns: "general",
			});
			break;
		}
		case ScheduleType.NineColouredDeer: {
			detailedBreakdown = nineColouredDeerDetailedBreakdown(now, locale);
			break;
		}
		case ScheduleType.NestingWorkshop: {
			detailedBreakdown = await nestingWorkshopDetailedBreakdown(now, locale);
			wikiURL = t("schedule.detailed-breakdown-nesting-workshop-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.VaultEldersBlessing: {
			detailedBreakdown = vaultEldersBlessingDetailedBreakdown(now, locale);
			wikiURL = t("schedule.detailed-breakdown-vault-elders-blessing-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.ProjectorOfMemories: {
			detailedBreakdown = projectorOfMemoriesDetailedBreakdown(now, locale);
			wikiURL = t("schedule.detailed-breakdown-projector-of-memories-wiki-button-url", {
				lng: locale,
				ns: "features",
			});
			break;
		}
		case ScheduleType.MeteorShower: {
			detailedBreakdown = meteorShowerDetailedBreakdown(now, locale);
			break;
		}
		case ScheduleType.NewYearFireworks: {
			detailedBreakdown = newYearFireworksDetailedBreakdown(now, locale);
			break;
		}
		case ScheduleType.RadianceEvent: {
			detailedBreakdown = radianceEventDetailedBreakdown(startOfDay, locale);
			break;
		}
		default: {
			throw new Error("Invalid schedule type for a detailed breakdown received.");
		}
	}

	const titleTextDisplay: APITextDisplayComponent = {
		type: ComponentType.TextDisplay,
		content: `## ${t(ScheduleTypeToLocaleKey[type], { lng: locale })}`,
	};

	const title: APIComponentInContainer = wikiURL
		? {
				type: ComponentType.Section,
				accessory: {
					type: ComponentType.Button,
					style: ButtonStyle.Link,
					url: wikiURL,
					label: t("wiki", { lng: locale, ns: "general" }),
				},
				components: [titleTextDisplay],
			}
		: titleTextDisplay;

	const components: APIMessageTopLevelComponent[] = [
		{
			type: ComponentType.Container,
			components: [
				title,
				{
					type: ComponentType.Separator,
					divider: true,
					spacing: SeparatorSpacingSize.Small,
				},
				...detailedBreakdown,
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
							custom_id: CustomId.ScheduleViewOverview,
							label: t("navigation-back", { lng: locale, ns: "general" }),
							emoji: MISCELLANEOUS_EMOJIS.ArrowLeft,
						},
					],
				},
			],
		},
	];

	let flags = MessageFlags.IsComponentsV2;

	if (ephemeral) {
		flags |= MessageFlags.Ephemeral;
	}

	await (reply
		? client.api.interactions.reply(interaction.id, interaction.token, { components, flags })
		: client.api.interactions.updateMessage(interaction.id, interaction.token, { components }));
}
