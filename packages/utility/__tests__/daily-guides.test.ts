import { deepEqual } from "node:assert/strict";
import { test } from "node:test";
import { ButtonStyle, ComponentType } from "discord-api-types/v10";
import { dailyGuidesContainer } from "../source/daily-guides-distribution.js";
import { visibleDaysCountItems } from "../source/daily-guides.js";
import { skyDate } from "../source/dates.js";
import { productionEmojis } from "../source/emojis/index.js";
import { ScheduleType, ScheduleTypeToLocaleKey } from "../source/schedule.js";
import type { Item } from "../source/utility/spirits.js";

test("Days count items start within 90 Sky days, active ones first.", () => {
	const today = skyDate(2026, 11, 1);

	const daysCount = [
		{ key: "day 91", start: skyDate(2027, 1, 31) },
		{ key: "day 90 in UTC", start: Temporal.ZonedDateTime.from("2027-01-31T05:00:00+00:00[UTC]") },
		{ key: "tomorrow", start: skyDate(2026, 11, 2) },
		{ key: "active", start: skyDate(2026, 10, 1), end: skyDate(2026, 12, 1) },
	];

	deepEqual(
		visibleDaysCountItems(daysCount, today).map(({ key }) => key),
		["active", "tomorrow", "day 90 in UTC"],
	);
});

test("An empty Nesting Workshop shows as none and one not yet entered is left out.", () => {
	const currentTime = skyDate(2027, 1, 1);
	const heading = `### ${ScheduleTypeToLocaleKey[ScheduleType.NestingWorkshop]}`;

	const nestingWorkshopTexts = (nestingWorkshopItems: readonly Item[] | null) =>
		dailyGuidesContainer({
			cdnURL: "https://example.com",
			currentTime,
			dailyGuides: {
				date: new Date(currentTime.epochMilliseconds),
				quest1: null,
				quest2: null,
				quest3: null,
				quest4: null,
				travelling_rock: null,
				travelling_rock_not_spawned: false,
				last_updated_at: null,
				last_updated_user_id: null,
			},
			date: currentTime.toPlainDate(),
			emojis: productionEmojis(),
			locale: "en-GB",
			nestingWorkshopItems,
			shardEruptionButton: {
				type: ComponentType.Button,
				style: ButtonStyle.Link,
				label: "More",
				url: "https://example.com",
			},
			t: (key: string) => key,
			upcomingUpdate: null,
			url: "https://example.com",
		}).container.components.flatMap((component) =>
			component.type === ComponentType.TextDisplay && component.content.startsWith(heading)
				? component.content
				: [],
		);

	deepEqual(nestingWorkshopTexts([]), [`${heading}\n\nnone`]);
	deepEqual(nestingWorkshopTexts(null), []);
});
