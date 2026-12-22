import { clsx } from "clsx";
import type React from "react";
import { useTranslation } from "react-i18next";
import { SKY_LOGO_PATH } from "~/utility/constants.js";
import { ClockIcon } from "./InterfaceIcons.js";

interface TimeTopBarProps {
	className?: string | undefined;
	compact?: boolean;
	localTime: React.ReactNode;
	skyTime: string;
}

export function TimeTopBar({ className, compact, localTime, skyTime }: TimeTopBarProps) {
	const { t } = useTranslation();
	const localTimeNotice = t("schedule.local-time-notice", { ns: "features" });
	const skyTimeLabel = t("schedule.sky-time", { ns: "features" });
	const skyIcon = (
		<span
			aria-hidden="true"
			className="size-4 shrink-0 rounded-[22.37%] bg-cover bg-center"
			style={{ backgroundImage: `url(${SKY_LOGO_PATH})` }}
		/>
	);

	if (compact) {
		return (
			<div
				className={clsx(
					"flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-gray-600 tabular-nums sm:text-sm dark:text-gray-300",
					className,
				)}
			>
				<div className="inline-flex items-center gap-1.5" title={localTimeNotice}>
					<ClockIcon aria-hidden="true" className="size-4 shrink-0" />
					<span className="sr-only">{localTimeNotice}</span>
					{localTime}
				</div>
				<div className="inline-flex items-center gap-1.5" title={skyTimeLabel}>
					{skyIcon}
					<span className="sr-only">{skyTimeLabel}</span>
					{skyTime}
				</div>
			</div>
		);
	}

	return (
		<div
			className={clsx("sticky z-20 flex gap-3", className)}
			style={{ top: "calc(var(--site-top-bar-height, 0px) + 0.5rem)" }}
		>
			<div className="flex flex-1 items-center gap-3 rounded-xl border border-gray-200 bg-white/90 px-3 py-2 shadow-lg backdrop-blur-md dark:border-gray-700 dark:bg-gray-900/90">
				<ClockIcon className="h-4 w-4 shrink-0 text-gray-500 dark:text-gray-400" />
				<div>
					<div className="font-mono text-sm leading-tight font-medium text-gray-900 dark:text-gray-100">
						{localTime}
					</div>
					<div className="text-[11px] leading-tight text-gray-400 dark:text-gray-500">
						{localTimeNotice}
					</div>
				</div>
			</div>
			<div
				className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white/90 px-3 py-2 shadow-lg backdrop-blur-md dark:border-gray-700 dark:bg-gray-900/90"
				title={skyTimeLabel}
			>
				{skyIcon}
				<div className="font-mono text-xs text-gray-500 dark:text-gray-400">{skyTime}</div>
			</div>
		</div>
	);
}
