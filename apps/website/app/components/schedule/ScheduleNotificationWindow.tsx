import { clsx } from "clsx";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDownIcon } from "~/components/InterfaceIcons.js";
import { TIME_WINDOW_TIMES, type TimeWindow } from "~/utility/push-notifications.js";
import {
	CHECKBOX_CLASS,
	CHECKBOX_LABEL_CLASS,
	NATIVE_SELECT_CLASS,
	NATIVE_SELECT_ICON_CLASS,
	SELECT_BORDER_CLASS,
	SELECT_SURFACE_CLASSES,
} from "~/utility/styles.js";
import type { TimePreferences } from "~/utility/time.js";

const DEFAULT_TIME_WINDOW = { start: "08:00:00", end: "22:00:00" } as const satisfies TimeWindow;
const TIME_WINDOW_EDGES = ["start", "end"] as const satisfies readonly (keyof TimeWindow)[];

export function ScheduleNotificationWindow({
	timeWindow,
	preferences,
	onChange,
}: {
	timeWindow: TimeWindow | null;
	preferences: TimePreferences;
	onChange: (timeWindow: TimeWindow | null) => void;
}) {
	const { t } = useTranslation();
	const { locale, hour12 } = preferences;
	const clock = new Intl.DateTimeFormat(locale, { timeStyle: "short", hour12, timeZone: "UTC" });

	return (
		<div>
			<label className={CHECKBOX_LABEL_CLASS}>
				<input
					checked={timeWindow !== null}
					className={CHECKBOX_CLASS}
					onChange={(event) => onChange(event.currentTarget.checked ? DEFAULT_TIME_WINDOW : null)}
					type="checkbox"
				/>
				{t("notifications.push-window", { ns: "features" })}
			</label>
			{timeWindow && (
				<div className="flex flex-wrap items-center gap-2 ps-2 pt-1 pb-2 min-[22rem]:ps-8">
					{TIME_WINDOW_EDGES.map((edge) => (
						<Fragment key={edge}>
							{edge === "end" && "–"}
							<div className="relative">
								<select
									aria-label={t(`notifications.push-window-${edge}`, { ns: "features" })}
									className={clsx(
										NATIVE_SELECT_CLASS,
										SELECT_BORDER_CLASS,
										SELECT_SURFACE_CLASSES.card,
									)}
									onChange={(event) =>
										onChange({ ...timeWindow, [edge]: event.currentTarget.value })
									}
									value={timeWindow[edge]}
								>
									{TIME_WINDOW_TIMES.map((time) => (
										<option key={time} value={time}>
											{clock.format(Date.parse(`1970-01-01T${time}Z`))}
										</option>
									))}
								</select>
								<ChevronDownIcon className={NATIVE_SELECT_ICON_CLASS} />
							</div>
						</Fragment>
					))}
				</div>
			)}
		</div>
	);
}
