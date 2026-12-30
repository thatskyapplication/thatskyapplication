import { ECDH } from "node:crypto";
import { data } from "react-router";
import { NotificationOffsetToMaximumValues } from "@thatskyapplication/utility";
import { getLocale } from "~/middleware/i18next.js";
import {
	PUSH_NOTIFICATION_TYPES,
	type PushNotification,
	TIME_WINDOW_TIMES,
} from "~/utility/push-notifications.js";
import {
	deletePushSubscription,
	fetchPushSettings,
	pausePushNotification,
	replacePushSubscription,
	savePushSettings,
} from "~/utility/push-notifications.server.js";
import { isValidTimeZone } from "~/utility/time-zone.js";
import { resolvePreferredTimeZone } from "~/utility/time-zone.server.js";
import type { Route } from "./+types/push-notifications.js";

const PUSH_SERVICE_HOSTS = [
	"fcm.googleapis.com",
	"jmt17.google.com",
	"push.services.mozilla.com",
	"notify.windows.com",
	"push.apple.com",
] as const;

const MAXIMUM_ENDPOINT_LENGTH = 2_048 as const;
const BASE64URL_REGEX = /^[\w-]+$/;
const OFFSET_REGEX = /^\d{1,2}$/;
const EPOCH_MILLISECONDS_REGEX = /^\d{13}$/;

function requireEndpoint(value: FormDataEntryValue | null) {
	const url = typeof value === "string" ? URL.parse(value) : null;

	if (
		!url ||
		url.href.length > MAXIMUM_ENDPOINT_LENGTH ||
		url.protocol !== "https:" ||
		!PUSH_SERVICE_HOSTS.some(
			(pushServiceHost) => url.host === pushServiceHost || url.host.endsWith(`.${pushServiceHost}`),
		)
	) {
		throw data(null, { status: 400 });
	}

	return url.href;
}

function requireKeys(formData: FormData) {
	const p256dh = formData.get("p256dh");
	const auth = formData.get("auth");

	if (
		typeof p256dh !== "string" ||
		typeof auth !== "string" ||
		!BASE64URL_REGEX.test(p256dh) ||
		!BASE64URL_REGEX.test(auth) ||
		Buffer.from(p256dh, "base64url").length !== 65 ||
		Buffer.from(auth, "base64url").length !== 16
	) {
		throw data(null, { status: 400 });
	}

	try {
		ECDH.convertKey(p256dh, "prime256v1", "base64url");
	} catch {
		throw data(null, { status: 400 });
	}

	return { p256dh, auth };
}

function requireType(value: FormDataEntryValue | null) {
	const type = PUSH_NOTIFICATION_TYPES.find(
		(pushNotificationType) => String(pushNotificationType) === value,
	);

	if (type === undefined) {
		throw data(null, { status: 400 });
	}

	return type;
}

function requireEpochMilliseconds(value: FormDataEntryValue | null) {
	if (typeof value !== "string" || !EPOCH_MILLISECONDS_REGEX.test(value)) {
		throw data(null, { status: 400 });
	}

	return Number(value);
}

function requireNotifications(formData: FormData) {
	const notifications: PushNotification[] = [];

	for (const type of PUSH_NOTIFICATION_TYPES) {
		const offset = formData.get(`offset-${type}`);
		const pausedUntil = formData.get(`paused-until-${type}`);

		if (offset === null) {
			continue;
		}

		if (
			typeof offset !== "string" ||
			!OFFSET_REGEX.test(offset) ||
			Number(offset) > NotificationOffsetToMaximumValues[type]
		) {
			throw data(null, { status: 400 });
		}

		notifications.push({
			type,
			offset: Number(offset),
			pausedUntil: pausedUntil === null ? null : requireEpochMilliseconds(pausedUntil),
		});
	}

	return notifications;
}

function requireWindowTime(value: FormDataEntryValue | null) {
	const time = TIME_WINDOW_TIMES.find((timeWindowTime) => timeWindowTime === value);

	if (time === undefined) {
		throw data(null, { status: 400 });
	}

	return time;
}

function requireTimeWindow(formData: FormData) {
	if (!formData.has("window-start")) {
		return null;
	}

	return {
		start: requireWindowTime(formData.get("window-start")),
		end: requireWindowTime(formData.get("window-end")),
	};
}

function deviceTimeZone(request: Request, formData: FormData) {
	const timeZone = formData.get("time-zone");

	return typeof timeZone === "string" && isValidTimeZone(timeZone)
		? timeZone
		: resolvePreferredTimeZone(request).timeZone;
}

export const loader = () => {
	throw data(null, { status: 404 });
};

export const action = async ({ request, context }: Route.ActionArgs) => {
	const formData = await request.formData();
	const endpoint = requireEndpoint(formData.get("endpoint"));

	switch (formData.get("intent")) {
		case "read":
			return Response.json(await fetchPushSettings(endpoint, deviceTimeZone(request, formData)));
		case "save": {
			const notifications = requireNotifications(formData);

			if (notifications.length === 0) {
				await deletePushSubscription(endpoint);
				break;
			}

			await savePushSettings({
				previousEndpoint: requireEndpoint(formData.get("previous-endpoint")),
				endpoint,
				...requireKeys(formData),
				locale: getLocale(context),
				notifications,
				timeWindow: requireTimeWindow(formData),
				timeZone: deviceTimeZone(request, formData),
			});

			break;
		}
		case "done-today":
			await pausePushNotification(
				endpoint,
				requireType(formData.get("type")),
				requireEpochMilliseconds(formData.get("start")),
			);

			break;
		case "resubscribe":
			await replacePushSubscription({
				previousEndpoint: requireEndpoint(formData.get("previous-endpoint")),
				endpoint,
				...requireKeys(formData),
			});

			break;
		default:
			throw data(null, { status: 400 });
	}

	return new Response(null, { status: 204 });
};
