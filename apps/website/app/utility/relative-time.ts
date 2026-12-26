export type RelativeTimeLabels = Readonly<Record<number, string>>;

export function inFinalMinute(remaining: number) {
	return remaining > 0 && remaining <= 60_000;
}

// Some events start between whole seconds. Keep the last second visible until then.
export function formatCountdownSeconds(remaining: number, locale: string) {
	const seconds = Math.max(0, Math.ceil(remaining / 1000));
	return new Intl.RelativeTimeFormat(locale).format(seconds, "second");
}

export function formatRelativeTime(
	timestamp: number,
	nowTimestamp: number,
	locale: string,
	timeZone: string,
) {
	const date = Temporal.Instant.fromEpochMilliseconds(timestamp).toZonedDateTimeISO(timeZone);
	const now = Temporal.Instant.fromEpochMilliseconds(nowTimestamp).toZonedDateTimeISO(timeZone);
	const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "always" });

	const calendarDuration = date
		.toPlainDateTime()
		.since(now.toPlainDateTime(), { largestUnit: "year" });

	const relativeTo = now.toPlainDate();

	for (const unit of ["year", "month", "week", "day"] as const) {
		const value = calendarDuration.total({ unit, relativeTo });

		if (Math.abs(value) >= 1) {
			return formatter.format(Math.trunc(value), unit);
		}
	}

	const exactDuration = date.since(now);

	for (const unit of ["hour", "minute"] as const) {
		const value = exactDuration.total(unit);

		if (Math.abs(value) >= 1) {
			return formatter.format(Math.trunc(value), unit);
		}
	}

	return formatter.format(Math.trunc(exactDuration.total("second")), "second");
}

export function relativeTimeLabels(
	timestamps: Iterable<number>,
	nowTimestamp: number,
	locale: string,
	timeZone: string,
): RelativeTimeLabels {
	const labels: Record<number, string> = {};

	for (const timestamp of timestamps) {
		labels[timestamp] ??= formatRelativeTime(timestamp, nowTimestamp, locale, timeZone);
	}

	return labels;
}
