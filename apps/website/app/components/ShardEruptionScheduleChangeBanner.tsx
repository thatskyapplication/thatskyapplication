import { clsx } from "clsx";
import { useState } from "react";
import { ExternalLink } from "~/components/ExternalLink";
import { cookieStoreSet } from "~/utility/cookie-store.client";
import {
	SHARD_ERUPTION_SCHEDULE_CHANGE_COOKIE_MAX_AGE,
	SHARD_ERUPTION_SCHEDULE_CHANGE_COOKIE_NAME,
	SHARD_ERUPTION_SCHEDULE_CHANGE_PATCH_NOTE_URL,
	SHARD_ERUPTION_SCHEDULE_CHANGE_URL,
} from "~/utility/shard-eruption-schedule-change";
import { WARNING_BANNER_CLASS } from "~/utility/styles.js";
import { WarningIcon, CloseIcon } from "./InterfaceIcons.js";

export function ShardEruptionScheduleChangeBanner({
	className,
	initialDismissed,
}: {
	className?: string | undefined;
	initialDismissed: boolean;
}) {
	const [dismissed, setDismissed] = useState(initialDismissed);

	if (dismissed) {
		return null;
	}

	const dismiss = () => {
		setDismissed(true);

		void cookieStoreSet({
			maxAge: SHARD_ERUPTION_SCHEDULE_CHANGE_COOKIE_MAX_AGE,
			name: SHARD_ERUPTION_SCHEDULE_CHANGE_COOKIE_NAME,
			value: "true",
		});
	};

	return (
		<div className={clsx(WARNING_BANNER_CLASS, "flex items-start gap-3", className)}>
			<WarningIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
			<div className="min-w-0 flex-1">
				<p className="text-sm font-medium text-amber-800 dark:text-amber-200">
					Dangerous shard eruptions have changed
				</p>
				<p className="text-xs text-amber-700 dark:text-amber-300">
					Since{" "}
					<ExternalLink href={SHARD_ERUPTION_SCHEDULE_CHANGE_PATCH_NOTE_URL}>35.5</ExternalLink>,
					the schedule of dangerous shard eruptions (red) has been modified. thatskyapplication is
					updated and you can{" "}
					<ExternalLink href={SHARD_ERUPTION_SCHEDULE_CHANGE_URL}>read more on Reddit</ExternalLink>
					.
				</p>
			</div>
			<button
				aria-label="Dismiss"
				className="-my-1 -me-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-amber-700 transition-colors hover:bg-amber-100 dark:text-amber-300 dark:hover:bg-amber-900/40"
				onClick={dismiss}
				type="button"
			>
				<CloseIcon aria-hidden="true" className="h-4 w-4" />
			</button>
		</div>
	);
}
