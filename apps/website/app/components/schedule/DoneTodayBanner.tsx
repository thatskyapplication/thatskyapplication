import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import {
	type NotificationTypes,
	NotificationTypeToLocaleKey,
	REPEATING_NOTIFICATION_TYPES,
} from "@thatskyapplication/utility";
import { ActionButton } from "~/components/ActionButton.js";
import { CheckIcon } from "~/components/InterfaceIcons.js";
import { useDoneToday } from "~/hooks/use-push-notifications.js";
import { FIELD_ERROR_CLASS } from "~/utility/styles.js";

function Banner({
	className,
	type,
	start,
}: {
	className: string;
	type: NotificationTypes;
	start: string;
}) {
	const { t } = useTranslation();
	const { status, markDone } = useDoneToday(type, start);

	if (status === "off") {
		return null;
	}

	return (
		<div
			className={clsx(
				"flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-900",
				className,
			)}
		>
			<div>
				<p className="font-medium">{t(NotificationTypeToLocaleKey[type])}</p>
				{status === "done" && (
					<p className="text-sm text-gray-600 dark:text-gray-300">
						{t("notifications.push-done-today-confirmation", { ns: "features" })}
					</p>
				)}
				{status === "failed" && (
					<p className={FIELD_ERROR_CLASS}>{t("notifications.push-error", { ns: "features" })}</p>
				)}
			</div>
			{status === "done" ? (
				<CheckIcon className="size-5 shrink-0 text-green-700 dark:text-green-400" />
			) : (
				<ActionButton
					className="shrink-0"
					disabled={status === "saving"}
					onClick={() => void markDone()}
					variant="primary"
				>
					{t("notifications.push-done-today", { ns: "features" })}
				</ActionButton>
			)}
		</div>
	);
}

export function DoneTodayBanner({ className }: { className: string }) {
	const [searchParams] = useSearchParams();
	const type = [...REPEATING_NOTIFICATION_TYPES].find(
		(repeatingType) => String(repeatingType) === searchParams.get("notification"),
	);

	return type === undefined ? null : (
		<Banner className={className} start={searchParams.get("start") ?? ""} type={type} />
	);
}
