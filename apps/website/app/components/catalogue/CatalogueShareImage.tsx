import { Dialog } from "@base-ui/react/dialog";
import { captureException } from "@sentry/react-router";
import { clsx } from "clsx";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouteLoaderData } from "react-router";
import { TIME_ZONE } from "@thatskyapplication/utility";
import { ActionAnchor, ActionButton } from "~/components/ActionButton.js";
import {
	CheckIcon,
	CopyIcon,
	DownloadIcon,
	ShareIcon,
	WarningIcon,
} from "~/components/InterfaceIcons.js";
import type { loader as rootLoader } from "~/root";
import {
	type CatalogueShareImageFrame,
	catalogueShareImageClipboardItem,
} from "~/utility/catalogue-share-image.js";
import { avatarURL, isAbortError } from "~/utility/functions.js";
import { getDocumentHour12 } from "~/utility/hour-cycle.js";
import { SKELETON_CLASS } from "~/utility/styles.js";

interface RenderedImage {
	file: File;
	url: string;
}

type Draw = (frame: CatalogueShareImageFrame) => Promise<File>;

interface Drawing {
	draw: Draw;
	image: RenderedImage | null;
}

interface Feedback {
	file: File;
	status: "copied" | "copy-error" | "share-error";
}

const SKY_PROFILE_ICON_PATH = "/me/sky-profile/icon" as const;
const AVATAR_SIZE = 256 as const;
const COPIED_STATUS_DURATION_MS = 2000 as const;
const NATIVE_SHARE_MEDIA_QUERY = "(hover: none) and (pointer: coarse)" as const;
const PREVIEW_CLASS = "aspect-video max-h-[60dvh] w-full rounded-lg" as const;

function canShareFile(file: File) {
	return (
		typeof navigator.canShare === "function" &&
		navigator.canShare({ files: [file] }) &&
		window.matchMedia(NATIVE_SHARE_MEDIA_QUERY).matches
	);
}

function canCopyImage() {
	return typeof ClipboardItem === "function" && typeof navigator.clipboard?.write === "function";
}

export function CatalogueShareImage({
	draw,
	locale,
	name,
	navigation,
	now,
}: {
	draw: Draw;
	locale: string;
	name: string;
	navigation?: ReactNode;
	now: Temporal.ZonedDateTime;
}) {
	const { t } = useTranslation();
	const rootData = useRouteLoaderData<typeof rootLoader>("root");
	const userDisplayName = rootData?.userDisplayName ?? "";
	const hasSkyProfileIcon = Boolean(rootData?.userIconURL);
	const discordAvatarURL = rootData?.user ? avatarURL(rootData.user, { size: AVATAR_SIZE }) : null;
	const [attempt, setAttempt] = useState(0);
	const [drawing, setDrawing] = useState<Drawing | null>(null);
	const [feedback, setFeedback] = useState<Feedback | null>(null);
	const currentDrawing = drawing?.draw === draw ? drawing : null;
	const image = currentDrawing?.image ?? null;
	const status = image && feedback?.file === image.file ? feedback.status : null;
	const drawingURL = drawing?.image?.url;

	useEffect(() => {
		const controller = new AbortController();
		const iconURLs = [];

		if (hasSkyProfileIcon) {
			iconURLs.push(SKY_PROFILE_ICON_PATH);
		}

		if (discordAvatarURL) {
			iconURLs.push(discordAvatarURL);
		}

		draw({
			date: t("catalogue.share-image-date", {
				date: new Intl.DateTimeFormat(locale, {
					day: "numeric",
					month: "long",
					year: "numeric",
					hour: "2-digit",
					minute: "2-digit",
					timeZone: TIME_ZONE,
					timeZoneName: "longOffset",
					hour12: getDocumentHour12(),
				}).format(Math.max(Date.now(), now.epochMilliseconds)),
				ns: "features",
			}),
			fileName: name,
			fontFamily: getComputedStyle(document.documentElement).getPropertyValue("--font-lato").trim(),
			heading: t("catalogue.share-image-heading", { name, ns: "features" }),
			iconURLs,
			localisation: { locale, t },
			signal: controller.signal,
			userDisplayName,
		}).then(
			(file) => {
				if (controller.signal.aborted) {
					return;
				}

				setDrawing({ draw, image: { file, url: URL.createObjectURL(file) } });
			},
			(error: unknown) => {
				if (controller.signal.aborted) {
					return;
				}

				captureException(error);
				setDrawing({ draw, image: null });
			},
		);

		return () => controller.abort();
	}, [attempt, discordAvatarURL, draw, hasSkyProfileIcon, locale, name, now, t, userDisplayName]);

	useEffect(() => {
		if (!drawingURL) {
			return;
		}

		return () => URL.revokeObjectURL(drawingURL);
	}, [drawingURL]);

	useEffect(() => {
		if (feedback?.status !== "copied") {
			return;
		}

		const timeout = window.setTimeout(() => setFeedback(null), COPIED_STATUS_DURATION_MS);
		return () => window.clearTimeout(timeout);
	}, [feedback]);

	async function copy(file: File) {
		try {
			await navigator.clipboard.write([catalogueShareImageClipboardItem(file)]);
			setFeedback({ file, status: "copied" });
		} catch (error) {
			captureException(error);
			setFeedback({ file, status: "copy-error" });
		}
	}

	async function share(file: File) {
		setFeedback(null);

		try {
			await navigator.share({ files: [file] });
		} catch (error) {
			if (!isAbortError(error)) {
				captureException(error);
				setFeedback({ file, status: "share-error" });
			}
		}
	}

	let preview = <div aria-hidden="true" className={clsx(PREVIEW_CLASS, SKELETON_CLASS)} />;

	if (image) {
		preview = (
			<img
				alt={t("catalogue.share-image-alt", { name, ns: "features" })}
				className="max-h-[60dvh] self-center rounded-lg"
				src={image.url}
			/>
		);
	} else if (currentDrawing) {
		preview = (
			<div
				className={clsx(
					PREVIEW_CLASS,
					"flex flex-col items-center justify-center gap-3 bg-gray-100 px-4 text-center dark:bg-gray-800",
				)}
			>
				<p className="text-sm text-gray-600 dark:text-gray-400">
					{t("catalogue.share-image-error", { ns: "features" })}
				</p>
				<ActionButton
					onClick={() => {
						setDrawing(null);
						setAttempt((previousAttempt) => previousAttempt + 1);
					}}
					variant="neutral"
				>
					{t("try-again", { ns: "general" })}
				</ActionButton>
			</div>
		);
	}

	let CopyButtonIcon = CopyIcon;
	let copyLabel = t("catalogue.share-image-copy", { ns: "features" });
	let ShareButtonIcon = ShareIcon;
	let shareLabel = t("share", { ns: "general" });
	let announcement = "";

	if (status === "copied") {
		CopyButtonIcon = CheckIcon;
		copyLabel = t("catalogue.share-image-copied", { ns: "features" });
		announcement = copyLabel;
	} else if (status === "copy-error") {
		CopyButtonIcon = WarningIcon;
		copyLabel = t("try-again", { ns: "general" });
		announcement = t("catalogue.share-image-copy-error", { ns: "features" });
	} else if (status === "share-error") {
		ShareButtonIcon = WarningIcon;
		shareLabel = t("try-again", { ns: "general" });
		announcement = t("catalogue.share-image-share-error", { ns: "features" });
	}

	return (
		<>
			{preview}
			<div className="flex flex-wrap items-center gap-2">
				{navigation}
				<div className="grid w-full grid-cols-2 gap-2 sm:ml-auto sm:flex sm:w-auto sm:flex-wrap sm:justify-end [&>*:nth-child(odd):last-child]:col-span-2">
					<Dialog.Close render={<ActionButton variant="secondary" />}>
						{t("close", { ns: "general" })}
					</Dialog.Close>
					{image && canCopyImage() && !canShareFile(image.file) ? (
						<ActionButton
							onClick={() => void copy(image.file)}
							variant={status === "copied" ? "success" : "neutral"}
						>
							<CopyButtonIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
							<span>{copyLabel}</span>
						</ActionButton>
					) : null}
					{image && canShareFile(image.file) ? (
						<ActionButton onClick={() => void share(image.file)} variant="neutral">
							<ShareButtonIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
							<span>{shareLabel}</span>
						</ActionButton>
					) : null}
					{image ? (
						<ActionAnchor download={image.file.name} href={image.url} variant="primary">
							<DownloadIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
							{t("catalogue.share-image-download", { ns: "features" })}
						</ActionAnchor>
					) : null}
				</div>
			</div>
			<span aria-atomic="true" className="sr-only" role="status">
				{announcement}
			</span>
		</>
	);
}
