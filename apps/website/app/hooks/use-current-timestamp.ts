import { useEffect, useRef, useState } from "react";
import { useRevalidator } from "react-router";
import { nextDailyReset, TIME_ZONE } from "@thatskyapplication/utility";

const DAILY_REVALIDATION_DELAY = 2_000 as const;

function nextDayTimestamp(timestamp: number, timeZone: string) {
	return nextDailyReset(
		Temporal.Instant.fromEpochMilliseconds(timestamp).toZonedDateTimeISO(timeZone),
	).epochMilliseconds;
}

export function useCurrentTimestamp(initialTimestamp: number, transitions?: readonly number[]) {
	const [currentTimestamp, setCurrentTimestamp] = useState(initialTimestamp);

	useEffect(() => {
		let timeout: ReturnType<typeof setTimeout> | null = null;

		const updateTimestamp = () => setCurrentTimestamp(Date.now());

		const scheduleNextUpdate = (immediate = false) => {
			const now = Date.now();
			const untilNextMinute = 60_000 - (now % 60_000);
			const transition = transitions?.find((timestamp) => timestamp > now);
			const remaining = transition === undefined ? Infinity : transition - now;
			// Wake at the start of the final minute, even for off-minute transitions.
			const delay = Math.min(
				untilNextMinute,
				remaining <= 60_000 ? Math.min(1000, remaining) : remaining - 60_000,
			);

			timeout = setTimeout(
				() => {
					updateTimestamp();
					scheduleNextUpdate();
				},
				immediate ? 0 : delay,
			);
		};

		const handleVisibilityChange = () => {
			if (document.visibilityState === "visible") {
				updateTimestamp();
			}
		};

		// Keep the server clock for hydration, then catch up on any missed minute or transition.
		const now = Date.now();
		const missedUpdate =
			Math.floor(now / 60_000) > Math.floor(initialTimestamp / 60_000) ||
			transitions?.some((time) => time > initialTimestamp && time <= now);
		scheduleNextUpdate(missedUpdate);
		window.addEventListener("focus", updateTimestamp);
		document.addEventListener("visibilitychange", handleVisibilityChange);

		return () => {
			if (timeout) {
				clearTimeout(timeout);
			}

			window.removeEventListener("focus", updateTimestamp);
			document.removeEventListener("visibilitychange", handleVisibilityChange);
		};
	}, [initialTimestamp, transitions]);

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
