import { setTimeout } from "node:timers/promises";
import { t } from "i18next";
import pQueue from "p-queue";
import {
	getVapidHeaders,
	type PushSubscription,
	type RequestOptions,
	sendNotification,
	type VapidKeys,
	WebPushError,
} from "web-push";
import {
	NotificationType,
	NotificationTypeToLocaleKey,
	type Packet,
	type PushMessage,
	REPEATING_NOTIFICATION_TYPES,
	skyNow,
	WEBSITE_URL,
} from "@thatskyapplication/utility";
import database from "./database.js";
import {
	type NotificationsData,
	notificationKey,
	notificationMessage,
} from "./notification-messages.js";
import pino from "./pino.js";

const PUSH_MAXIMUM_TIME_TO_LIVE_SECONDS = 86_400 as const;
const PUSH_PASSAGE_TIME_TO_LIVE_SECONDS = 900 as const;
const VAPID_LIFETIME_MILLISECONDS = 43_200_000 as const;
const VAPID_RENEWAL_MILLISECONDS = 3_600_000 as const;

// Google wrongly answers 410 at times in a subscription's first 10 seconds. The retries outlast that.
const PUSH_GONE_STATUS_CODES: ReadonlySet<number> = new Set([404, 410]);
const PUSH_RETRY_DELAYS_MILLISECONDS = [2_000, 8_000, 20_000] as const;

// web-push never settles when a response is cut off.
const queue = new pQueue({ concurrency: 50, timeout: 15_000 });
const vapidHeaders = new Map<string, { expiration: number; headers: { Authorization: string } }>();
const activeRuns = new Set<Promise<void>>();

function vapidHeadersFor(endpoint: string, { publicKey, privateKey }: VapidKeys) {
	const { origin } = new URL(endpoint);
	const cached = vapidHeaders.get(origin);

	if (cached && cached.expiration - Date.now() > VAPID_RENEWAL_MILLISECONDS) {
		return cached.headers;
	}

	const expiration = Date.now() + VAPID_LIFETIME_MILLISECONDS;

	const headers = getVapidHeaders(
		origin,
		WEBSITE_URL,
		publicKey,
		privateKey,
		"aes128gcm",
		Math.floor(expiration / 1_000),
	);

	vapidHeaders.set(origin, { expiration, headers });
	return headers;
}

function pushTimeToLive({ type, timeUntilStart, start, end }: NotificationsData) {
	const expiry = timeUntilStart === 0 ? end : start;

	if (!expiry) {
		return type === NotificationType.Passage
			? PUSH_PASSAGE_TIME_TO_LIVE_SECONDS
			: PUSH_MAXIMUM_TIME_TO_LIVE_SECONDS;
	}

	const seconds = Math.floor((expiry.epochMilliseconds - Date.now()) / 1_000);
	return Math.min(Math.max(seconds, 1), PUSH_MAXIMUM_TIME_TO_LIVE_SECONDS);
}

function pushPayload(notification: NotificationsData, locale: string, tag: string) {
	const { type, timeUntilStart, start } = notification;
	const repeating = REPEATING_NOTIFICATION_TYPES.has(type);

	const page =
		type === NotificationType.RegularShardEruption || type === NotificationType.StrongShardEruption
			? "/shard-eruptions"
			: "/schedule";

	return JSON.stringify({
		id: `${tag}-${start.epochMilliseconds}-${timeUntilStart}`,
		title: t(NotificationTypeToLocaleKey[type], { lng: locale }),
		body: notificationMessage(notification, locale, {
			emoji: () => "",
			link: (label) => label,
			timestamp: (date, style) => `{${date.epochMilliseconds},${style}}`,
		})
			.replaceAll(/\s+/g, " ")
			.trim(),
		lang: locale,
		tag,
		type,
		start: start.epochMilliseconds,
		// Safari never shows the button, so the page has one too.
		url: repeating ? `${page}?notification=${type}&start=${start.epochMilliseconds}` : page,
		actions: repeating
			? [
					{
						action: "done-today",
						title: t("notifications.push-done-today", { lng: locale, ns: "features" }),
					},
				]
			: [],
	} satisfies PushMessage);
}

function isWithinWindow({
	window_start,
	window_end,
	time_zone,
}: Pick<Packet<"notifications_push">, "window_start" | "window_end" | "time_zone">) {
	if (window_start === null || window_end === null || time_zone === null) {
		return true;
	}

	const time = skyNow().withTimeZone(time_zone).toPlainTime().toString({ smallestUnit: "second" });

	return window_start < window_end
		? time >= window_start && time < window_end
		: time >= window_start || time < window_end;
}

async function deliverPushNotification(
	subscription: PushSubscription,
	payload: string,
	options: RequestOptions,
) {
	for (const delay of PUSH_RETRY_DELAYS_MILLISECONDS) {
		try {
			await queue.add(() => sendNotification(subscription, payload, options));
			return;
		} catch (error) {
			if (
				error instanceof WebPushError &&
				error.statusCode < 500 &&
				error.statusCode !== 429 &&
				!PUSH_GONE_STATUS_CODES.has(error.statusCode)
			) {
				throw error;
			}
		}

		await setTimeout(delay);
	}

	await queue.add(() => sendNotification(subscription, payload, options));
}

async function sendPushNotification(notification: NotificationsData, vapidKeys: VapidKeys) {
	const { type, timeUntilStart } = notification;

	try {
		const subscriptions = await database
			.selectFrom("notifications_push_types")
			.innerJoin(
				"notifications_push",
				"notifications_push.endpoint",
				"notifications_push_types.endpoint",
			)
			.select([
				"notifications_push.endpoint",
				"p256dh",
				"auth",
				"locale",
				"window_start",
				"window_end",
				"time_zone",
			])
			.where("type", "=", type)
			.where("offset", "=", timeUntilStart)
			.where((eb) =>
				eb.or([
					eb("muted_until", "is", null),
					eb("muted_until", "<=", new Date(notification.start.epochMilliseconds)),
				]),
			)
			.execute();

		if (subscriptions.length === 0) {
			return;
		}

		const key = notificationKey(notification);
		const tag = key === undefined ? String(type) : `${type}-${key}`;
		const TTL = pushTimeToLive(notification);
		const payloads = new Map<string, string>();
		const expiredEndpoints: string[] = [];
		const errors: unknown[] = [];
		let outsideWindow = 0;

		await Promise.all(
			subscriptions.map(async (subscription) => {
				const { endpoint, p256dh, auth, locale } = subscription;
				const payload = payloads.get(locale) ?? pushPayload(notification, locale, tag);
				payloads.set(locale, payload);

				try {
					if (REPEATING_NOTIFICATION_TYPES.has(type) && !isWithinWindow(subscription)) {
						outsideWindow++;
						return;
					}

					await deliverPushNotification({ endpoint, keys: { p256dh, auth } }, payload, {
						headers: vapidHeadersFor(endpoint, vapidKeys),
						timeout: 10_000,
						TTL,
						urgency: "high",
					});
				} catch (error) {
					if (!(error instanceof WebPushError)) {
						errors.push(error);
					} else if (PUSH_GONE_STATUS_CODES.has(error.statusCode)) {
						expiredEndpoints.push(endpoint);
					} else {
						// The original holds the endpoint, which gives access to the device's settings.
						errors.push(
							new Error(
								`${new URL(endpoint).host} responded with ${error.statusCode}: ${error.body}`,
							),
						);
					}
				}
			}),
		);

		if (outsideWindow === subscriptions.length) {
			return;
		}

		if (expiredEndpoints.length > 0) {
			await database
				.deleteFrom("notifications_push")
				.where("endpoint", "in", expiredEndpoints)
				.execute();
		}

		const delivered =
			subscriptions.length - outsideWindow - expiredEndpoints.length - errors.length;

		const message = `Push notification ${type} (${timeUntilStart} mins until) delivered to ${delivered === 1 ? `${delivered} device` : `${delivered} devices`}.`;

		if (errors.length > 0) {
			pino.error(
				new AggregateError(errors, "Error whilst sending push notifications."),
				`${message} Errors: ${errors.length}`,
			);
		} else {
			pino.info(message);
		}
	} catch (error) {
		pino.error(error, "Error whilst sending push notifications.");
	}
}

export function sendPushNotifications(
	notifications: readonly NotificationsData[],
	vapidKeys: VapidKeys,
) {
	for (const notification of notifications) {
		const run = sendPushNotification(notification, vapidKeys);
		activeRuns.add(run);
		void run.finally(() => activeRuns.delete(run));
	}
}

export async function stopPushNotifications() {
	await Promise.all(activeRuns);
}
