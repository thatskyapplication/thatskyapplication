import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import {
	NotificationOffsetToMaximumValues,
	type NotificationTypes,
	NotificationTypeToLocaleKey,
	nextDailyReset,
	REPEATING_NOTIFICATION_TYPES,
	skyNow,
} from "@thatskyapplication/utility";
import { ChevronDownIcon } from "~/components/InterfaceIcons.js";
import type { PushNotification } from "~/utility/push-notifications.js";
import { SELECT_BORDER_CLASS, SELECT_SURFACE_CLASSES } from "~/utility/styles.js";

const CHECKBOX_LABEL_CLASS =
	"flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-gray-100 has-focus-visible:outline-2 has-focus-visible:outline-blue-500 dark:hover:bg-gray-800" as const;

const CHECKBOX_CLASS = "size-4 shrink-0 accent-blue-600" as const;

export function ScheduleNotificationRow({
	type,
	notification,
	onChange,
}: {
	type: NotificationTypes;
	notification: PushNotification | null;
	onChange: (notification: PushNotification | null) => void;
}) {
	const { t } = useTranslation();
	const label = t(NotificationTypeToLocaleKey[type]);

	return (
		<div>
			<div className="flex flex-wrap items-center justify-end gap-x-2">
				<label className={clsx(CHECKBOX_LABEL_CLASS, "flex-1")}>
					<input
						checked={notification !== null}
						className={CHECKBOX_CLASS}
						onChange={(event) =>
							onChange(event.currentTarget.checked ? { type, offset: 0, pausedUntil: null } : null)
						}
						type="checkbox"
					/>
					{label}
				</label>
				{notification && (
					<div className="relative shrink-0">
						<select
							aria-label={label}
							className={clsx(
								"h-8 min-w-44 cursor-pointer appearance-none rounded-lg border ps-2 pe-7 text-base text-gray-900 tabular-nums focus-visible:outline-2 focus-visible:outline-blue-500 sm:text-sm dark:text-gray-100",
								SELECT_BORDER_CLASS,
								SELECT_SURFACE_CLASSES.card,
							)}
							onChange={(event) =>
								onChange({ ...notification, offset: Number(event.currentTarget.value) })
							}
							value={notification.offset}
						>
							{Array.from({ length: NotificationOffsetToMaximumValues[type] + 1 }, (_, offset) => (
								<option key={offset} value={offset}>
									{offset === 0
										? t("notifications.push-offset-now", { ns: "features" })
										: t("notifications.push-offset-minutes", { count: offset, ns: "features" })}
								</option>
							))}
						</select>
						<ChevronDownIcon className="pointer-events-none absolute inset-y-0 end-2 my-auto size-4 text-gray-600 dark:text-gray-400" />
					</div>
				)}
			</div>
			{notification && REPEATING_NOTIFICATION_TYPES.has(type) && (
				<label className={clsx(CHECKBOX_LABEL_CLASS, "ms-6")}>
					<input
						checked={notification.pausedUntil !== null}
						className={CHECKBOX_CLASS}
						onChange={(event) =>
							onChange({
								...notification,
								pausedUntil: event.currentTarget.checked
									? nextDailyReset(skyNow()).epochMilliseconds
									: null,
							})
						}
						type="checkbox"
					/>
					{t("notifications.push-done-today", { ns: "features" })}
				</label>
			)}
		</div>
	);
}
