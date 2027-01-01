import { Dialog } from "@base-ui/react/dialog";
import { useMediaQuery } from "@base-ui/react/unstable-use-media-query";
import { clsx } from "clsx";
import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ExternalLink } from "~/components/ExternalLink";
import { SKY_COTL_INFOGRAPHICS_DATABASE_URL } from "~/utility/constants.js";
import { CloseIcon } from "./InterfaceIcons.js";

export interface SelectedInfographic {
	acknowledgement: string | null;
	imageURL: string;
}

interface InfographicPreviewProps extends SelectedInfographic {
	desktop?: "inline" | "modal";
	fullSizeLabel?: string | undefined;
	imageAlt?: string;
	onClose: () => void;
	title: string;
}

const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)" as const;

export function InfographicPreview({
	acknowledgement,
	desktop = "modal",
	fullSizeLabel,
	imageAlt,
	imageURL,
	onClose,
	title,
}: InfographicPreviewProps) {
	const { t } = useTranslation();
	const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY, { defaultMatches: false });
	const modalCloseButtonRef = useRef<HTMLButtonElement>(null);
	const previousFocusedElementRef = useRef<HTMLElement | null>(null);
	const useModal = desktop === "modal" || !isDesktop;

	useEffect(() => {
		previousFocusedElementRef.current =
			document.activeElement instanceof HTMLElement ? document.activeElement : null;
	}, []);

	const restorePreviousFocus = useCallback(() => {
		const previousFocusedElement = previousFocusedElementRef.current;

		if (previousFocusedElement && document.contains(previousFocusedElement)) {
			previousFocusedElement.focus();
		}
	}, []);

	const closeInlinePreview = () => {
		restorePreviousFocus();
		onClose();
	};

	useEffect(() => {
		if (useModal) {
			return;
		}

		const handleEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				restorePreviousFocus();
				onClose();
			}
		};

		document.addEventListener("keydown", handleEscape);

		return () => {
			document.removeEventListener("keydown", handleEscape);
		};
	}, [onClose, restorePreviousFocus, useModal]);

	const content = (
		<>
			<div className="mb-4 flex shrink-0 items-center justify-between gap-3">
				<h2 className="min-w-0 flex-1 text-sm font-semibold wrap-anywhere text-gray-900 dark:text-white">
					{title}
				</h2>
				{fullSizeLabel && (
					<ExternalLink
						className="regular-link inline-flex min-h-9 max-w-1/2 items-center gap-1 text-sm font-medium wrap-anywhere"
						href={imageURL}
						icon
						iconClassName="h-3.5 w-3.5 shrink-0"
					>
						{fullSizeLabel}
					</ExternalLink>
				)}
				<button
					aria-label={t("close", { ns: "general" })}
					className="shrink-0 rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
					onClick={useModal ? onClose : closeInlinePreview}
					ref={modalCloseButtonRef}
					type="button"
				>
					<CloseIcon className="h-4 w-4" />
				</button>
			</div>
			<div className="flex min-h-0 flex-1 flex-col items-center justify-center">
				<img
					alt={imageAlt ?? title}
					className="block min-h-0 max-w-full rounded-lg object-contain shadow-lg select-none [-webkit-user-drag:none]"
					draggable={false}
					src={imageURL}
				/>
			</div>
			{acknowledgement && (
				<p className="mt-3 shrink-0 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
					{t("infographic-by", { ns: "general", acknowledgement })}{" "}
					<ExternalLink href={SKY_COTL_INFOGRAPHICS_DATABASE_URL} icon iconClassName="h-3 w-3">
						Sky:CoTL Infographics Database
					</ExternalLink>
				</p>
			)}
		</>
	);

	if (useModal) {
		return (
			<Dialog.Root
				onOpenChange={(open) => {
					if (!open) {
						onClose();
					}
				}}
				open
			>
				<Dialog.Portal>
					<Dialog.Backdrop className="fixed inset-0 z-50 bg-gray-950/70 backdrop-blur-sm" />
					<Dialog.Popup
						aria-label={title}
						className={clsx(
							"fixed top-[calc(50%-var(--status-bar-allowance,0px)/2)] left-1/2 z-50 flex w-[calc(100vw-2rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border-2 bg-white p-4 shadow-2xl dark:bg-gray-900",
							fullSizeLabel
								? "h-[min(calc(100vw+5rem),calc(100dvh-var(--status-bar-allowance,0px)-2rem))] sm:max-w-[calc(100dvh-var(--status-bar-allowance,0px)-6rem)] sm:min-w-96"
								: "h-[calc(100dvh-var(--status-bar-allowance,0px)-2rem)] sm:h-[calc(100dvh-var(--status-bar-allowance,0px)-3rem)]",
						)}
						initialFocus={modalCloseButtonRef}
					>
						{content}
					</Dialog.Popup>
				</Dialog.Portal>
			</Dialog.Root>
		);
	}

	return (
		<aside
			aria-label={title}
			className="sticky top-[calc(var(--site-top-bar-height,0px)+1rem)] hidden max-h-[calc(100svh-var(--site-top-bar-height,0px)-2rem)] w-[min(42vw,40rem)] shrink-0 flex-col overflow-hidden rounded-2xl border-2 bg-white p-4 shadow-2xl lg:flex dark:bg-gray-900"
		>
			{content}
		</aside>
	);
}
