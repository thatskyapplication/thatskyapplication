import { useTranslation } from "react-i18next";
import { nextScheduleOccurrences, type ScheduleDefinition } from "@thatskyapplication/utility";
import { SkeletonText } from "~/components/SkeletonText.js";
import { type ScheduleTime, scheduleTimeFormatter, type TimePreferences } from "~/utility/time.js";

export function ScheduleWindows({
	schedule,
	now,
	preferences,
	timeZoneEstimated,
}: {
	schedule: ScheduleDefinition;
	now: Temporal.ZonedDateTime;
	preferences: TimePreferences;
	timeZoneEstimated: boolean;
}) {
	const { t } = useTranslation();
	const { locale, timeZone, hour12 } = preferences;
	const today = now.withTimeZone(timeZone).toPlainDate();
	const windows = nextScheduleOccurrences(schedule.resolve, now, 3);
	const dayFormat = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone });
	const clock = new Intl.DateTimeFormat(locale, { timeStyle: "short", hour12, timeZone });
	const formatTime = scheduleTimeFormatter(clock, t, dayFormat);
	const groups = new Map<string, ScheduleTime[]>();

	for (const window of windows) {
		const day = window.start.withTimeZone(timeZone).toPlainDate();
		const label = window.active
			? t("now", { ns: "general" })
			: day.equals(today)
				? t("next-window", { ns: "general" })
				: dayFormat.format(window.start.epochMilliseconds);
		const times = groups.get(label) ?? [];
		times.push(formatTime(window));
		groups.set(label, times);
	}

	return (
		<dl className="space-y-1.5 text-xs text-gray-700 dark:text-gray-300">
			{Array.from(groups, ([label, times]) => (
				<div className="flex flex-wrap gap-x-4 gap-y-1" key={label}>
					<dt className="min-w-8 font-semibold">
						{timeZoneEstimated ? <SkeletonText>{label}</SkeletonText> : label}
					</dt>
					<dd className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
						{times.map(({ timestamp, label: range }) => (
							<span key={timestamp}>
								{timeZoneEstimated ? <SkeletonText>{range}</SkeletonText> : range}
							</span>
						))}
					</dd>
				</div>
			))}
		</dl>
	);
}
