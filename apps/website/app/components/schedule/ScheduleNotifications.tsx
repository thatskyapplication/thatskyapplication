import { Dialog } from "@base-ui/react/dialog";
import { clsx } from "clsx";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRevalidator, useSearchParams } from "react-router";
import { type NotificationTypes, REPEATING_NOTIFICATION_TYPES } from "@thatskyapplication/utility";
import { ActionButton } from "~/components/ActionButton.js";
import { BellIcon, CloseIcon } from "~/components/InterfaceIcons.js";
import { ScheduleNotificationRow } from "~/components/schedule/ScheduleNotificationRow.js";
import { ScheduleNotificationWindow } from "~/components/schedule/ScheduleNotificationWindow.js";
import { Sparkles } from "~/components/Sparkles.js";
import {
	markPushNotificationsSeen,
	usePushNotificationsUpsell,
} from "~/hooks/use-push-notifications-upsell.js";
import { usePushNotifications } from "~/hooks/use-push-notifications.js";
import {
	PUSH_NOTIFICATION_GROUPS,
	PUSH_NOTIFICATION_TYPES,
	type PushNotification,
	type TimeWindow,
} from "~/utility/push-notifications.js";
import {
	COUNT_BADGE_CLASS,
	DIALOGUE_BACKDROP_CLASS,
	DIALOGUE_POPUP_CLASS,
	DIALOGUE_TITLE_CLASS,
	FORM_ERROR_BANNER_CLASS,
	SECTION_HEADER_BUTTON_CLASS,
} from "~/utility/styles.js";
import type { TimePreferences } from "~/utility/time.js";

const PushNotificationsStatusToLocaleKey = {
	blocked: "notifications.push-blocked",
	failed: "notifications.push-error",
	install: "notifications.push-install",
	loading: "notifications.push-description",
	ready: "notifications.push-description",
	unsupported: "notifications.push-unsupported",
} as const;

const PushNotificationsSaveErrorToLocaleKey = {
	dismissed: "notifications.push-dismissed",
	failed: "notifications.push-error",
	refused: "notifications.push-refused",
} as const;

export function ScheduleNotifications({
	initialCount,
	preferences,
	vapidPublicKey,
}: {
	initialCount: number;
	preferences: TimePreferences;
	vapidPublicKey: string;
}) {
	const { t } = useTranslation();
	const popupRef = useRef<HTMLDivElement>(null);
	const { state, saving, saveError, load, save } = usePushNotifications(
		vapidPublicKey,
		preferences.timeZone,
	);

	const { revalidate } = useRevalidator();
	const [searchParams, setSearchParams] = useSearchParams();
	const linked = searchParams.has("notifications");
	const [opensOnceLoaded, setOpensOnceLoaded] = useState(linked);
	const [open, setOpen] = useState(false);
	const showSparkles = usePushNotificationsUpsell() && !open;
	const [choices, setChoices] = useState<ReadonlyMap<NotificationTypes, PushNotification | null>>(
		new Map(),
	);
	const [timeWindowChoice, setTimeWindowChoice] = useState<TimeWindow | null | undefined>();

	const saved = state.status === "ready" ? state.notifications : [];
	const count = state.status === "loading" ? initialCount : saved.length;
	const savedTimeWindow = state.status === "ready" ? state.timeWindow : null;
	const timeWindow = timeWindowChoice === undefined ? savedTimeWindow : timeWindowChoice;
	const draft: PushNotification[] = [];

	for (const type of PUSH_NOTIFICATION_TYPES) {
		const choice = choices.get(type);
		const notification =
			choice === undefined
				? saved.find((savedNotification) => savedNotification.type === type)
				: choice;

		if (notification) {
			draft.push(notification);
		}
	}

	const hasRepeating = draft.some(({ type }) => REPEATING_NOTIFICATION_TYPES.has(type));

	if (opensOnceLoaded && state.status !== "loading") {
		setOpensOnceLoaded(false);
		setOpen(true);
	}

	async function saveDraft() {
		const settings = { notifications: draft, timeWindow: draft.length > 0 ? timeWindow : null };
		const saved = await save(settings);
		setOpen(!saved);

		if (saved) {
			void revalidate();
		}
	}

	return (
		<Dialog.Root
			onOpenChange={(nextOpen) => {
				if (nextOpen) {
					setChoices(new Map());
					setTimeWindowChoice(undefined);
					load();
				}

				setOpen(nextOpen);
			}}
			onOpenChangeComplete={(nextOpen) => {
				if (nextOpen) {
					markPushNotificationsSeen();
				} else if (linked) {
					setSearchParams(
						{},
						{ defaultShouldRevalidate: false, preventScrollReset: true, replace: true },
					);
				}
			}}
			open={open}
		>
			<Dialog.Trigger className={SECTION_HEADER_BUTTON_CLASS}>
				<span
					className={clsx(
						"relative -m-2 p-2",
						showSparkles && "text-amber-700 dark:text-amber-200",
					)}
				>
					<BellIcon className="size-4" />
					{showSparkles && <Sparkles className="-scale-x-100" />}
				</span>
				<span className="max-sm:sr-only">{t("notifications.title", { ns: "features" })}</span>
				{count > 0 && <span className={COUNT_BADGE_CLASS}>{count}</span>}
			</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Backdrop className={DIALOGUE_BACKDROP_CLASS} />
				<Dialog.Popup
					className={clsx(
						DIALOGUE_POPUP_CLASS,
						"max-h-[calc(100dvh-var(--status-bar-allowance,0px)-2rem)] w-[min(28rem,calc(100vw-2rem))] outline-none",
					)}
					initialFocus={linked ? popupRef : undefined}
					ref={popupRef}
				>
					<div className="flex items-start justify-between gap-2 px-4 py-3">
						<div>
							<Dialog.Title className={DIALOGUE_TITLE_CLASS}>
								{t("notifications.title", { ns: "features" })}
							</Dialog.Title>
							<Dialog.Description className="text-sm text-gray-600 dark:text-gray-300">
								{t(PushNotificationsStatusToLocaleKey[state.status], { ns: "features" })}
							</Dialog.Description>
						</div>
						<Dialog.Close
							aria-label={t("close", { ns: "general" })}
							className="-me-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
						>
							<CloseIcon className="size-4" />
						</Dialog.Close>
					</div>
					{state.status === "install" && (
						<ol className="list-decimal space-y-1 ps-9 pe-4 pb-4 text-sm">
							<li>{t("notifications.push-install-step-safari", { ns: "features" })}</li>
							<li>{t("notifications.push-install-step-share", { ns: "features" })}</li>
							<li>{t("notifications.push-install-step-open", { ns: "features" })}</li>
						</ol>
					)}
					{state.status === "failed" && (
						<button
							className="regular-link min-h-9 self-start px-4 pb-3 text-sm font-medium"
							onClick={load}
							type="button"
						>
							{t("try-again", { ns: "general" })}
						</button>
					)}
					{(state.status === "loading" || state.status === "ready") && (
						<>
							<div className="flex flex-col overflow-y-auto overscroll-contain border-y">
								<div className="overscroll-contain px-3 py-3 [@media(min-height:32rem)]:overflow-y-auto">
									<fieldset className="space-y-3" disabled={saving || state.status === "loading"}>
										{PUSH_NOTIFICATION_GROUPS.map(({ label, types }) => (
											<div aria-label={t(label)} key={label} role="group">
												<p className="px-2 pb-1 text-sm font-semibold">{t(label)}</p>
												{types.map((type) => (
													<ScheduleNotificationRow
														key={type}
														notification={
															draft.find((notification) => notification.type === type) ?? null
														}
														onChange={(notification) =>
															setChoices(new Map(choices).set(type, notification))
														}
														type={type}
													/>
												))}
											</div>
										))}
									</fieldset>
								</div>
								<fieldset
									className={clsx("shrink-0 border-t px-3 py-2", !hasRepeating && "*:opacity-60")}
									disabled={saving || state.status === "loading" || !hasRepeating}
								>
									<ScheduleNotificationWindow
										onChange={setTimeWindowChoice}
										preferences={preferences}
										timeWindow={timeWindow}
									/>
								</fieldset>
							</div>
							{saveError && (
								<p className={clsx(FORM_ERROR_BANNER_CLASS, "mx-4 mt-3")} role="alert">
									{t(PushNotificationsSaveErrorToLocaleKey[saveError], { ns: "features" })}
								</p>
							)}
							<div className="flex items-center gap-4 px-4 py-3 text-sm font-medium">
								{draft.length > 0 && (
									<button
										className="regular-link min-h-9"
										disabled={saving}
										onClick={() => {
											setChoices(new Map(PUSH_NOTIFICATION_TYPES.map((type) => [type, null])));
											setTimeWindowChoice(null);
										}}
										type="button"
									>
										{t("clear", { ns: "general" })}
									</button>
								)}
								<ActionButton
									className="ms-auto"
									disabled={saving || state.status === "loading"}
									onClick={() => void saveDraft()}
									variant="primary"
								>
									{t(saving ? "saving" : "save", { ns: "general" })}
								</ActionButton>
							</div>
						</>
					)}
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
