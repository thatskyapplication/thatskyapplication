import { useEffect, useRef, useState } from "react";
import { useRevalidator } from "react-router";
import { nextDailyReset, TIME_ZONE } from "@thatskyapplication/utility";

const DAILY_REVALIDATION_DELAY = 2_000 as const;

function nextDayTimestamp(timestamp: number, timeZone: string) {
	return nextDailyReset(
		Temporal.Instant.fromEpochMilliseconds(timestamp).toZonedDateTimeISO(timeZone),
	).epochMilliseconds;
}

export function useCurrentTimestamp(initialTimestamp: number) {
	const [currentTimestamp, setCurrentTimestamp] = useState(initialTimestamp);

	useEffect(() => {
		let timeout: ReturnType<typeof setTimeout> | null = null;

		const updateTimestamp = () => setCurrentTimestamp(Date.now());

		const scheduleNextUpdate = () => {
			timeout = setTimeout(
				() => {
					updateTimestamp();
					scheduleNextUpdate();
				},
				60_000 - (Date.now() % 60_000),
			);
		};

		const handleVisibilityChange = () => {
			if (document.visibilityState === "visible") {
				updateTimestamp();
			}
		};

		scheduleNextUpdate();
		window.addEventListener("focus", updateTimestamp);
		document.addEventListener("visibilitychange", handleVisibilityChange);

		return () => {
			if (timeout) {
				clearTimeout(timeout);
			}

			window.removeEventListener("focus", updateTimestamp);
			document.removeEventListener("visibilitychange", handleVisibilityChange);
		};
	}, []);

	return Math.max(currentTimestamp, initialTimestamp);
}

export function useDailyRevalidator(
	currentTimestamp: number,
	loaderTimestamp: number,
	timeZone: string,
) {
	const { revalidate } = useRevalidator();
	const newestLoaderTimestamp = useRef(loaderTimestamp);
	const deviceClockLead = useRef(0);
	const revalidatedDayEnd = useRef<number | null>(null);

	useEffect(() => {
		if (loaderTimestamp > newestLoaderTimestamp.current) {
			newestLoaderTimestamp.current = loaderTimestamp;
			deviceClockLead.current = Date.now() - loaderTimestamp;
		}
	}, [loaderTimestamp]);

	useEffect(() => {
		const dayEnd = nextDayTimestamp(loaderTimestamp, timeZone);

		const lead =
			revalidatedDayEnd.current === dayEnd
				? deviceClockLead.current
				: Math.min(deviceClockLead.current, 0);

		const timeout = setTimeout(
			() => {
				revalidatedDayEnd.current = dayEnd;
				void revalidate();
			},
			Math.max(dayEnd + lead - Date.now(), 0) + DAILY_REVALIDATION_DELAY,
		);

		return () => clearTimeout(timeout);
	}, [currentTimestamp, loaderTimestamp, revalidate, timeZone]);
}

export function useSkyDailyResetRevalidator(currentTimestamp: number, loaderTimestamp: number) {
	useDailyRevalidator(currentTimestamp, loaderTimestamp, TIME_ZONE);
}
