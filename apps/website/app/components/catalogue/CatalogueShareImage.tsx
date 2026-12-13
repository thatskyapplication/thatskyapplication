import { Dialog } from "@base-ui/react/dialog";
import { captureException } from "@sentry/react-router";
import { clsx } from "clsx";
import { Check, Copy, Download, Share2, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouteLoaderData } from "react-router";
import { type SeasonIds, skySeasons, TIME_ZONE } from "@thatskyapplication/utility";
import { ActionAnchor, ActionButton } from "~/components/ActionButton.js";
import type { loader as rootLoader } from "~/root";
import {
	catalogueShareImageClipboardItem,
	renderCatalogueShareImage,
} from "~/utility/catalogue-share-image.js";
import { seasonFriendshipTrees, seasonItemsOutsideFriendshipTrees } from "~/utility/catalogue.js";
import { avatarURL, isAbortError } from "~/utility/functions.js";
import { getDocumentHour12 } from "~/utility/hour-cycle.js";
import { SKELETON_CLASS } from "~/utility/styles.js";
import { CatalogueShareSeasonNavigation } from "./CatalogueShareSeasonNavigation";

interface RenderedImage {
	file: File;
	url: string;
}

interface Drawing {
	data: ReadonlySet<number>;
	image: RenderedImage | null;
	seasonId: SeasonIds;
	seasonal: boolean;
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
	data,
	locale,
	seasonId,
	seasonal,
}: {
	data: ReadonlySet<number>;
	locale: string;
	seasonId: SeasonIds;
	seasonal: boolean;
}) {
	const { t } = useTranslation();
	const rootData = useRouteLoaderData<typeof rootLoader>("root");
	const name = rootData?.userDisplayName ?? "";
	const hasSkyProfileIcon = Boolean(rootData?.userIconURL);
	const discordAvatarURL = rootData?.user ? avatarURL(rootData.user, { size: AVATAR_SIZE }) : null;
	const seasonName = t(`seasons.${seasonId}`, { ns: "general" });
	const [attempt, setAttempt] = useState(0);
	const [drawing, setDrawing] = useState<Drawing | null>(null);
	const [feedback, setFeedback] = useState<Feedback | null>(null);

	const currentDrawing =
		drawing?.data === data && drawing.seasonId === seasonId && drawing.seasonal === seasonal
			? drawing
			: null;

	const image = currentDrawing?.image ?? null;
	const status = image && feedback?.file === image.file ? feedback.status : null;
	const drawingURL = drawing?.image?.url;

	useEffect(() => {
		const season = skySeasons().get(seasonId);

		if (!season) {
			return;
		}

		let cancelled = false;
		const iconURLs = [];

		if (hasSkyProfileIcon) {
			iconURLs.push(SKY_PROFILE_ICON_PATH);
		}

		if (discordAvatarURL) {
			iconURLs.push(discordAvatarURL);
		}

		const trees = seasonFriendshipTrees(season, seasonal);

		renderCatalogueShareImage({
			bannerURL: `/seasons/${season.id}/banner`,
			data,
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
				}).format(Date.now()),
				ns: "features",
			}),
			fileName: seasonName,
			fontFamily: getComputedStyle(document.documentElement).getPropertyValue("--font-lato").trim(),
			heading: t("catalogue.share-image-heading", { ns: "features", season: seasonName }),
			iconURLs,
			items: seasonItemsOutsideFriendshipTrees(season, trees),
			localisation: { locale, t },
			name,
			seasonId: season.id,
			trees,
		}).then(
			(file) => {
				if (cancelled) {
					return;
				}

				setDrawing({ data, image: { file, url: URL.createObjectURL(file) }, seasonId, seasonal });
			},
			(error: unknown) => {
				if (cancelled) {
					return;
				}

				captureException(error);
				setDrawing({ data, image: null, seasonId, seasonal });
			},
		);

		return () => {
			cancelled = true;
		};
	}, [
		attempt,
		data,
		discordAvatarURL,
		hasSkyProfileIcon,
		locale,
		name,
		seasonId,
		seasonName,
		seasonal,
		t,
	]);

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
				alt={t("catalogue.share-image-alt", { ns: "features", season: seasonName })}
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

	let CopyIcon = Copy;
	let copyLabel = t("catalogue.share-image-copy", { ns: "features" });
	let ShareIcon = Share2;
	let shareLabel = t("share", { ns: "general" });
	let announcement = "";

	if (status === "copied") {
		CopyIcon = Check;
		copyLabel = t("catalogue.share-image-copied", { ns: "features" });
		announcement = copyLabel;
	} else if (status === "copy-error") {
		CopyIcon = TriangleAlert;
		copyLabel = t("try-again", { ns: "general" });
		announcement = t("catalogue.share-image-copy-error", { ns: "features" });
	} else if (status === "share-error") {
		ShareIcon = TriangleAlert;
		shareLabel = t("try-again", { ns: "general" });
		announcement = t("catalogue.share-image-share-error", { ns: "features" });
	}

	return (
		<>
			{preview}
			<div className="flex flex-wrap items-center gap-2">
				<CatalogueShareSeasonNavigation seasonId={seasonId} />
				<div className="grid w-full grid-cols-2 gap-2 sm:ml-auto sm:flex sm:w-auto sm:flex-wrap sm:justify-end [&>*:nth-child(odd):last-child]:col-span-2">
					<Dialog.Close render={<ActionButton variant="secondary" />}>
						{t("close", { ns: "general" })}
					</Dialog.Close>
					{image && canCopyImage() && !canShareFile(image.file) ? (
						<ActionButton
							onClick={() => void copy(image.file)}
							variant={status === "copied" ? "success" : "neutral"}
						>
							<CopyIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
							<span>{copyLabel}</span>
						</ActionButton>
					) : null}
					{image && canShareFile(image.file) ? (
						<ActionButton onClick={() => void share(image.file)} variant="neutral">
							<ShareIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
							<span>{shareLabel}</span>
						</ActionButton>
					) : null}
					{image ? (
						<ActionAnchor download={image.file.name} href={image.url} variant="primary">
							<Download aria-hidden="true" className="h-4 w-4 shrink-0" />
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
