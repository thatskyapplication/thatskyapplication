import { Dialog } from "@base-ui/react/dialog";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ActionButton } from "~/components/ActionButton.js";
import { ShareIcon } from "~/components/InterfaceIcons.js";
import {
	DIALOGUE_BACKDROP_CLASS,
	DIALOGUE_POPUP_CLASS,
	DIALOGUE_TITLE_CLASS,
	VIEW_LINK_CLASS,
} from "~/utility/styles.js";

export function CatalogueShareDialogue({
	children,
	label,
	primary = false,
}: {
	children: ReactNode;
	label?: string;
	primary?: boolean;
}) {
	const { t } = useTranslation();
	const title = t("catalogue.share-image-title", { ns: "features" });

	return (
		<Dialog.Root>
			<Dialog.Trigger
				className={
					primary
						? undefined
						: clsx("inline-flex cursor-pointer items-center gap-1.5", VIEW_LINK_CLASS)
				}
				render={primary ? <ActionButton size="large" variant="primary" /> : undefined}
			>
				<ShareIcon aria-hidden="true" className="h-4 w-4" />
				<span>{label ?? title}</span>
			</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Backdrop className={DIALOGUE_BACKDROP_CLASS} />
				<Dialog.Popup
					className={clsx(
						DIALOGUE_POPUP_CLASS,
						"max-h-[calc(100dvh-var(--status-bar-allowance,0px)-2rem)] w-[min(64rem,calc(100vw-2rem))] gap-3 overflow-y-auto p-5",
					)}
				>
					<Dialog.Title className={DIALOGUE_TITLE_CLASS}>{title}</Dialog.Title>
					{children}
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
