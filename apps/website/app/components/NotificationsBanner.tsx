import { useState } from "react";
import { Link, useLocation, useRouteLoaderData } from "react-router";
import { BellIcon, CloseIcon } from "~/components/InterfaceIcons.js";
import { ScheduleIcon } from "~/components/SkyIcons.js";
import {
	markPushNotificationsSeen,
	usePushNotificationsUpsell,
} from "~/hooks/use-push-notifications-upsell.js";
import type { loader as rootLoader } from "~/root.js";
import { PUBLIC_PATHS } from "~/utility/constants.js";

export function NotificationsBanner() {
	const surveyBanner = useRouteLoaderData<typeof rootLoader>("root")?.surveyBanner;
	const { pathname } = useLocation();
	const upsell = usePushNotificationsUpsell();
	const [dismissed, setDismissed] = useState(false);

	if (
		!upsell ||
		dismissed ||
		surveyBanner ||
		!(PUBLIC_PATHS as readonly string[]).includes(pathname) ||
		pathname === "/schedule" ||
		pathname.endsWith("/terms-privacy")
	) {
		return null;
	}

	return (
		<aside
			aria-label="Push notifications"
			className="relative shrink-0 border-b border-indigo-300/20 bg-[#1c284d] text-white"
		>
			<div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-2 px-3 py-3 sm:flex-row sm:gap-5 sm:px-14">
				<div className="flex items-center gap-3 pe-9 sm:pe-0">
					<ScheduleIcon className="size-8 shrink-0 text-amber-100" />
					<div>
						<p className="text-sm font-semibold">Get notified when things happen in Sky!</p>
						<p className="text-xs text-indigo-100 md:text-sm">
							Grandma, shard eruptions, travelling spirits, and more, on your phone or computer.
						</p>
					</div>
				</div>
				<Link
					className="inline-flex items-center justify-center gap-2 rounded-lg border border-sky-100/25 bg-white/10 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-yellow-300 sm:shrink-0"
					to="/schedule?notifications"
				>
					<BellIcon className="size-4 text-sky-200" />
					Notifications
				</Link>
			</div>
			<button
				aria-label="Dismiss notifications banner"
				className="absolute end-2 top-2 inline-flex size-9 items-center justify-center rounded-lg text-indigo-100 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-yellow-300 sm:end-4 sm:top-1/2 sm:-translate-y-1/2"
				onClick={() => {
					markPushNotificationsSeen();
					setDismissed(true);
				}}
				type="button"
			>
				<CloseIcon className="size-4" />
			</button>
		</aside>
	);
}
