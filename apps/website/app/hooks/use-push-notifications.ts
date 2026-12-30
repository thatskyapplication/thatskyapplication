import { captureException } from "@sentry/react-router";
import { useEffect, useState } from "react";
import type { NotificationTypes } from "@thatskyapplication/utility";
import { cookieStoreSet } from "~/utility/cookie-store.client.js";
import {
	PUSH_NOTIFICATION_COUNT_COOKIE,
	type PushNotification,
	type PushSettings,
	type TimeWindow,
} from "~/utility/push-notifications.js";
import { getBrowserTimeZone } from "~/utility/time-zone.js";

const PUSH_NOTIFICATIONS_KEY = "push-notifications" as const;

type PushNotificationsState =
	| { status: "blocked" | "failed" | "install" | "loading" | "unsupported" }
	| ({ status: "ready" } & PushSettings);

interface PushDevice {
	endpoint: string;
	notifications: readonly PushNotification[];
	timeWindow?: TimeWindow | null;
}

function rememberedDevice() {
	try {
		return JSON.parse(localStorage.getItem(PUSH_NOTIFICATIONS_KEY) ?? "null") as PushDevice | null;
	} catch {
		return null;
	}
}

function rememberDevice(device: PushDevice | null) {
	try {
		if (device) {
			localStorage.setItem(PUSH_NOTIFICATIONS_KEY, JSON.stringify(device));
		} else {
			localStorage.removeItem(PUSH_NOTIFICATIONS_KEY);
		}
	} catch {}
}

async function postPushNotifications(fields: Readonly<Record<string, string>>) {
	const response = await fetch("/push-notifications", {
		body: new URLSearchParams(fields),
		method: "POST",
		signal: AbortSignal.timeout(15_000),
	});

	if (!response.ok) {
		throw new Error(`Push notifications responded with ${response.status}.`);
	}

	return response;
}

async function currentSubscription() {
	const registration = await navigator.serviceWorker.getRegistration();
	return registration ? registration.pushManager.getSubscription() : null;
}

async function subscribe(vapidPublicKey: string, renew: boolean) {
	await navigator.serviceWorker.register("/service-worker.js", { type: "module" });
	const { pushManager } = await navigator.serviceWorker.ready;

	if (renew) {
		const subscription = await pushManager.getSubscription();
		await subscription?.unsubscribe();
	}

	try {
		// Chrome waits forever when it can't reach Google.
		return await Promise.race([
			pushManager.subscribe({ applicationServerKey: vapidPublicKey, userVisibleOnly: true }),
			new Promise<null>((resolve) => {
				setTimeout(resolve, 60_000, null);
			}),
		]);
	} catch (error) {
		// Brave, which has no push service by default.
		if (error instanceof DOMException && error.name === "AbortError") {
			return null;
		}

		throw error;
	}
}

async function readPushSettings(): Promise<PushSettings> {
	const subscription = await currentSubscription();

	if (!subscription) {
		return { notifications: [], timeWindow: null };
	}

	const response = await postPushNotifications({
		intent: "read",
		endpoint: subscription.endpoint,
		"time-zone": getBrowserTimeZone() ?? "",
	});

	return (await response.json()) as PushSettings;
}

async function fetchPushSettings(vapidPublicKey: string) {
	const savedSettings = await readPushSettings();

	if (savedSettings.notifications.length > 0) {
		return savedSettings;
	}

	// iOS can lose a subscription without telling the service worker.
	const device = rememberedDevice();

	if (!device || Notification.permission !== "granted") {
		return savedSettings;
	}

	const settings = { notifications: device.notifications, timeWindow: device.timeWindow ?? null };
	const result = await savePushSettings(settings, vapidPublicKey, true);
	return result === "saved" ? settings : null;
}

async function loadPushNotifications(vapidPublicKey: string): Promise<PushNotificationsState> {
	if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) {
		const { maxTouchPoints, userAgent } = navigator;

		return {
			status:
				/iPhone|iPad/.test(userAgent) || (userAgent.includes("Macintosh") && maxTouchPoints > 1)
					? "install"
					: "unsupported",
		};
	}

	if (Notification.permission === "denied") {
		return { status: "blocked" };
	}

	try {
		const settings = await navigator.locks.request(PUSH_NOTIFICATIONS_KEY, () =>
			fetchPushSettings(vapidPublicKey),
		);

		return settings ? { status: "ready", ...settings } : { status: "failed" };
	} catch (error) {
		captureException(error);
		return { status: "failed" };
	}
}

async function savePushSettings(
	{ notifications, timeWindow }: PushSettings,
	vapidPublicKey: string,
	renew: boolean,
): Promise<"failed" | "refused" | "saved"> {
	const previousEndpoint = rememberedDevice()?.endpoint;

	try {
		if (notifications.length === 0) {
			const subscription = await currentSubscription();
			const endpoint = subscription?.endpoint ?? previousEndpoint;
			rememberDevice(null);

			await Promise.all([
				subscription?.unsubscribe(),
				endpoint && postPushNotifications({ intent: "save", endpoint }),
			]);

			return "saved";
		}

		const subscription = await subscribe(vapidPublicKey, renew);

		if (!subscription) {
			return "refused";
		}

		const { endpoint } = subscription;
		const { p256dh = "", auth = "" } = subscription.toJSON().keys ?? {};

		const fields: Record<string, string> = {
			intent: "save",
			"previous-endpoint": previousEndpoint ?? endpoint,
			endpoint,
			p256dh,
			auth,
			"time-zone": getBrowserTimeZone() ?? "",
		};

		if (timeWindow) {
			fields["window-start"] = timeWindow.start;
			fields["window-end"] = timeWindow.end;
		}

		for (const { type, offset, pausedUntil } of notifications) {
			fields[`offset-${type}`] = String(offset);

			if (pausedUntil !== null) {
				fields[`paused-until-${type}`] = String(pausedUntil);
			}
		}

		await postPushNotifications(fields);

		rememberDevice({
			endpoint,
			notifications: notifications.map(({ type, offset }) => ({ type, offset, pausedUntil: null })),
			timeWindow,
		});

		return "saved";
	} catch (error) {
		captureException(error);
		return "failed";
	}
}

async function readDoneToday(type: NotificationTypes) {
	try {
		const { notifications } = await readPushSettings();
		const notification = notifications.find((savedNotification) => savedNotification.type === type);

		if (!notification) {
			return "off";
		}

		return notification.pausedUntil === null ? "ready" : "done";
	} catch {
		return "ready";
	}
}

async function saveDoneToday(type: NotificationTypes, start: string) {
	try {
		const subscription = await currentSubscription();

		await postPushNotifications({
			intent: "done-today",
			endpoint: subscription!.endpoint,
			type: String(type),
			start,
		});

		return "done";
	} catch (error) {
		captureException(error);
		return "failed";
	}
}

export function useDoneToday(type: NotificationTypes, start: string) {
	const [status, setStatus] = useState<"done" | "failed" | "off" | "ready" | "saving">("ready");

	useEffect(() => {
		void readDoneToday(type).then((savedStatus) =>
			setStatus((current) => (current === "ready" ? savedStatus : current)),
		);
	}, [type]);

	async function markDone() {
		setStatus("saving");
		setStatus(await saveDoneToday(type, start));
	}

	return { status, markDone };
}

export function usePushNotifications(vapidPublicKey: string, timeZone: string) {
	const [state, setState] = useState<PushNotificationsState>({ status: "loading" });
	const [saving, setSaving] = useState(false);
	const [saveError, setSaveError] = useState<"dismissed" | "failed" | "refused" | null>(null);

	// Loading also moves the saved hours to the device's current time zone.
	useEffect(() => {
		void loadPushNotifications(vapidPublicKey).then(setState);
	}, [vapidPublicKey, timeZone]);

	useEffect(() => {
		if (state.status === "loading" || state.status === "failed") {
			return;
		}

		const count = state.status === "ready" ? state.notifications.length : 0;

		void cookieStoreSet({
			name: PUSH_NOTIFICATION_COUNT_COOKIE,
			value: String(count),
			maxAge: count > 0 ? 31536000 : 0,
		});
	}, [state]);

	function load() {
		setSaveError(null);
		setState((current) => (current.status === "failed" ? { status: "loading" } : current));
		void loadPushNotifications(vapidPublicKey).then(setState);
	}

	async function save(settings: PushSettings) {
		setSaveError(null);

		const permission =
			settings.notifications.length > 0 ? await Notification.requestPermission() : "granted";

		if (permission === "denied") {
			setState({ status: "blocked" });
			return false;
		}

		if (permission === "default") {
			setSaveError("dismissed");
			return false;
		}

		setSaving(true);

		const result = await navigator.locks.request(PUSH_NOTIFICATIONS_KEY, () =>
			savePushSettings(
				settings,
				vapidPublicKey,
				state.status === "ready" && state.notifications.length === 0,
			),
		);

		setSaving(false);

		if (result !== "saved") {
			setSaveError(result);
			return false;
		}

		setState({ status: "ready", ...settings });
		return true;
	}

	return { state, saving, saveError, load, save };
}
