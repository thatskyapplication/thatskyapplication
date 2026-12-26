import { useEffect, useRef, useState } from "react";
import { cookieStoreGet, cookieStoreSet } from "~/utility/cookie-store.client.js";
import {
	HIDDEN_SCHEDULES_COOKIE,
	parseHiddenSchedules,
	type ScheduleFilter,
} from "~/utility/schedule.js";

export type ScheduleFilterUpdate = (saved: readonly ScheduleFilter[]) => readonly ScheduleFilter[];

// Keep a refresh from racing a save, including when two tabs have the dialog open.
function withSavedFilters(action: (saved: readonly ScheduleFilter[]) => void | Promise<void>) {
	async function run() {
		const saved = await cookieStoreGet(HIDDEN_SCHEDULES_COOKIE);
		return action(parseHiddenSchedules(saved));
	}

	if (navigator.locks) {
		void navigator.locks.request(HIDDEN_SCHEDULES_COOKIE, run);
	} else {
		void run();
	}
}

export function useScheduleFilters(initialHidden: readonly ScheduleFilter[]) {
	const [hidden, setHidden] = useState(initialHidden);
	const channel = useRef<BroadcastChannel | null>(null);

	useEffect(() => {
		const refresh = () => withSavedFilters(setHidden);
		const updates =
			typeof BroadcastChannel === "undefined"
				? null
				: new BroadcastChannel(HIDDEN_SCHEDULES_COOKIE);
		channel.current = updates;
		updates?.addEventListener("message", refresh);
		window.addEventListener("focus", refresh);
		window.addEventListener("pageshow", refresh);
		refresh();

		return () => {
			updates?.close();
			channel.current = null;
			window.removeEventListener("focus", refresh);
			window.removeEventListener("pageshow", refresh);
		};
	}, []);

	function changeFilters(update: ScheduleFilterUpdate) {
		withSavedFilters(async (saved) => {
			const next = update(saved);
			await cookieStoreSet({
				name: HIDDEN_SCHEDULES_COOKIE,
				value: next.join(","),
				maxAge: next.length > 0 ? 31536000 : 0,
			});
			setHidden(next);
			channel.current?.postMessage(null);
		});
	}

	return [hidden, changeFilters] as const;
}
