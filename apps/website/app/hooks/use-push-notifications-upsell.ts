import { useSyncExternalStore } from "react";
import { pushNotificationsObstacle } from "~/utility/push-notifications.js";

const PUSH_NOTIFICATIONS_SEEN_STORAGE_KEY = "push-notifications-seen" as const;

function subscribeToStorage(onChange: () => void) {
	window.addEventListener("storage", onChange);
	return () => window.removeEventListener("storage", onChange);
}

function shouldUpsell() {
	const obstacle = pushNotificationsObstacle();

	if (obstacle ? obstacle !== "install" : Notification.permission === "granted") {
		return false;
	}

	try {
		return localStorage.getItem(PUSH_NOTIFICATIONS_SEEN_STORAGE_KEY) !== "true";
	} catch {
		return false;
	}
}

export function markPushNotificationsSeen() {
	try {
		localStorage.setItem(PUSH_NOTIFICATIONS_SEEN_STORAGE_KEY, "true");
	} catch {}
}

export function usePushNotificationsUpsell() {
	return useSyncExternalStore(subscribeToStorage, shouldUpsell, () => false);
}
