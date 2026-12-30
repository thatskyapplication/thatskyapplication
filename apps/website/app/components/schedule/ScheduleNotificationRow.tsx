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
import {
	CHECKBOX_CLASS,
	CHECKBOX_LABEL_CLASS,
	NATIVE_SELECT_CLASS,
	NATIVE_SELECT_ICON_CLASS,
	SELECT_BORDER_CLASS,
	SELECT_SURFACE_CLASSES,
} from "~/utility/styles.js";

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
								"min-w-44",
								NATIVE_SELECT_CLASS,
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
						<ChevronDownIcon className={NATIVE_SELECT_ICON_CLASS} />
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
