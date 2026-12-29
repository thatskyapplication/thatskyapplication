import { captureException } from "@sentry/react-router";
import { useEffect, useState } from "react";
import type { NotificationTypes } from "@thatskyapplication/utility";
import type { PushNotification } from "~/utility/push-notifications.js";

const PUSH_NOTIFICATIONS_KEY = "push-notifications" as const;

type PushNotificationsState =
	| { status: "blocked" | "failed" | "install" | "loading" | "unsupported" }
	| { status: "ready"; notifications: readonly PushNotification[] };

interface PushDevice {
	endpoint: string;
	notifications: readonly PushNotification[];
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

async function readPushNotifications() {
	const subscription = await currentSubscription();

	if (!subscription) {
		return [];
	}

	const response = await postPushNotifications({ intent: "read", endpoint: subscription.endpoint });
	return (await response.json()) as PushNotification[];
}

async function fetchPushNotifications(vapidPublicKey: string) {
	const savedNotifications = await readPushNotifications();

	if (savedNotifications.length > 0) {
		return savedNotifications;
	}

	// iOS can lose a subscription without telling the service worker.
	const notifications = rememberedDevice()?.notifications ?? [];

	if (notifications.length === 0 || Notification.permission !== "granted") {
		return [];
	}

	const result = await savePushNotifications(notifications, vapidPublicKey, true);
	return result === "saved" ? notifications : null;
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
		const notifications = await navigator.locks.request(PUSH_NOTIFICATIONS_KEY, () =>
			fetchPushNotifications(vapidPublicKey),
		);

		return notifications ? { status: "ready", notifications } : { status: "failed" };
	} catch (error) {
		captureException(error);
		return { status: "failed" };
	}
}

async function savePushNotifications(
	notifications: readonly PushNotification[],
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
		};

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
		});

		return "saved";
	} catch (error) {
		captureException(error);
		return "failed";
	}
}

async function readDoneToday(type: NotificationTypes) {
	try {
		const notifications = await readPushNotifications();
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

export function usePushNotifications(vapidPublicKey: string) {
	const [state, setState] = useState<PushNotificationsState>({ status: "loading" });
	const [saving, setSaving] = useState(false);
	const [saveError, setSaveError] = useState<"dismissed" | "failed" | "refused" | null>(null);

	useEffect(() => {
		void loadPushNotifications(vapidPublicKey).then(setState);
	}, [vapidPublicKey]);

	function load() {
		setSaveError(null);
		setState((current) => (current.status === "failed" ? { status: "loading" } : current));
		void loadPushNotifications(vapidPublicKey).then(setState);
	}

	async function save(notifications: readonly PushNotification[]) {
		setSaveError(null);

		const permission =
			notifications.length > 0 ? await Notification.requestPermission() : "granted";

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
			savePushNotifications(
				notifications,
				vapidPublicKey,
				state.status === "ready" && state.notifications.length === 0,
			),
		);

		setSaving(false);

		if (result !== "saved") {
			setSaveError(result);
			return false;
		}

		setState({ status: "ready", notifications });
		return true;
	}

	return { state, saving, saveError, load, save };
}
