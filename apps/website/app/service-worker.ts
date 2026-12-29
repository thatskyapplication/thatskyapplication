/// <reference lib="webworker" />

import type { NotificationTypes, PushMessage } from "@thatskyapplication/utility";

declare const self: ServiceWorkerGlobalScope;

// TypeScript leaves out options that not every browser supports.
interface PushNotificationOptions extends NotificationOptions {
	actions: PushMessage["actions"];
	renotify: boolean;
}

const ICON_PATH = "/android-chrome-192x192.png" as const;

// Chrome only lets a tapped notification open a page for 10 seconds.
const REQUEST_TIMEOUT_MILLISECONDS = 8_000 as const;

const shownIds = new Set<string>();

function formatTime(lang: string, epochMilliseconds: number, style: string) {
	if (style === "time") {
		return new Intl.DateTimeFormat(lang, { timeStyle: "short" }).format(epochMilliseconds);
	}

	const relativeTimeFormat = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
	const minutes = Math.round((epochMilliseconds - Date.now()) / 60_000);

	if (Math.abs(minutes) < 60) {
		return relativeTimeFormat.format(minutes, "minute");
	}

	const hours = Math.round(minutes / 60);

	return Math.abs(hours) < 24
		? relativeTimeFormat.format(hours, "hour")
		: relativeTimeFormat.format(Math.round(hours / 24), "day");
}

async function postPushNotifications(fields: Readonly<Record<string, string>>) {
	const response = await fetch("/push-notifications", {
		body: new URLSearchParams(fields),
		method: "POST",
		signal: AbortSignal.timeout(REQUEST_TIMEOUT_MILLISECONDS),
	});

	if (!response.ok) {
		throw new Error(`Push notifications responded with ${response.status}.`);
	}
}

async function showNotification(message: PushMessageData | null) {
	try {
		const { id, title, body, lang, tag, type, start, url, actions } =
			message!.json() as PushMessage;

		// A deploy can send the same push twice.
		const renotify = !shownIds.has(id);
		shownIds.add(id);

		const options: PushNotificationOptions = {
			actions,
			body: body.replaceAll(/\{(\d+),(\w+)\}/g, (_, epochMilliseconds: string, style: string) =>
				formatTime(lang, Number(epochMilliseconds), style),
			),
			data: { type, start, url },
			icon: ICON_PATH,
			lang,
			renotify,
			tag,
		};

		await self.registration.showNotification(title, options);
	} catch {
		// Browsers revoke the permission when a push shows nothing.
		await self.registration.showNotification("thatskyapplication", {
			data: { url: "/schedule" },
			icon: ICON_PATH,
		});
	}
}

async function pauseUntilDailyReset(type: NotificationTypes, start: number, url: string) {
	try {
		const subscription = await self.registration.pushManager.getSubscription();

		await postPushNotifications({
			intent: "done-today",
			endpoint: subscription!.endpoint,
			type: String(type),
			start: String(start),
		});
	} catch {
		await self.clients.openWindow(url);
	}
}

async function resubscribe(
	oldSubscription: PushSubscription,
	newSubscription: PushSubscription | null,
) {
	const subscription =
		newSubscription ?? (await self.registration.pushManager.subscribe(oldSubscription.options));

	const { p256dh = "", auth = "" } = subscription.toJSON().keys ?? {};

	await postPushNotifications({
		intent: "resubscribe",
		"previous-endpoint": oldSubscription.endpoint,
		endpoint: subscription.endpoint,
		p256dh,
		auth,
	});
}

self.addEventListener("install", () => {
	void self.skipWaiting();
});

self.addEventListener("push", (event) => {
	event.waitUntil(showNotification(event.data));
});

self.addEventListener("notificationclick", (event) => {
	const { type, start, url } = event.notification.data as Pick<
		PushMessage,
		"type" | "start" | "url"
	>;

	event.notification.close();

	event.waitUntil(
		event.action === "done-today"
			? pauseUntilDailyReset(type, start, url)
			: self.clients.openWindow(url),
	);
});

self.addEventListener("pushsubscriptionchange", (event) => {
	if (event.oldSubscription) {
		event.waitUntil(resubscribe(event.oldSubscription, event.newSubscription));
	}
});
