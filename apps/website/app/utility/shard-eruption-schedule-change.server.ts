import { parseCookie } from "cookie";
import { SHARD_ERUPTION_SCHEDULE_CHANGE_COOKIE_NAME } from "~/utility/shard-eruption-schedule-change";

export function isShardEruptionScheduleChangeDismissed(request: Request) {
	return (
		parseCookie(request.headers.get("Cookie") ?? "")[SHARD_ERUPTION_SCHEDULE_CHANGE_COOKIE_NAME] ===
		"true"
	);
}
