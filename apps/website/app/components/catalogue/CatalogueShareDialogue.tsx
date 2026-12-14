import { Dialog } from "@base-ui/react/dialog";
import { clsx } from "clsx";
import { Share2 } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { SeasonIds } from "@thatskyapplication/utility";
import {
	DIALOGUE_BACKDROP_CLASS,
	DIALOGUE_POPUP_CLASS,
	DIALOGUE_TITLE_CLASS,
	VIEW_LINK_CLASS,
} from "~/utility/styles.js";
import { CatalogueShareImage } from "./CatalogueShareImage";

export function CatalogueShareDialogue({
	data,
	locale,
	navigation,
	seasonId,
	seasonal,
}: {
	data: ReadonlySet<number>;
	locale: string;
	navigation?: ReactNode;
	seasonId: SeasonIds;
	seasonal: boolean;
}) {
	const { t } = useTranslation();

	return (
		<Dialog.Root>
			<Dialog.Trigger
				className={clsx("inline-flex cursor-pointer items-center gap-1.5", VIEW_LINK_CLASS)}
			>
				<Share2 aria-hidden="true" className="h-4 w-4" />
				<span>{t("catalogue.share-image-title", { ns: "features" })}</span>
			</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Backdrop className={DIALOGUE_BACKDROP_CLASS} />
				<Dialog.Popup
					className={clsx(
						DIALOGUE_POPUP_CLASS,
						"max-h-[calc(100dvh-2rem)] w-[min(64rem,calc(100vw-2rem))] gap-3 overflow-y-auto p-5",
					)}
				>
					<Dialog.Title className={DIALOGUE_TITLE_CLASS}>
						{t("catalogue.share-image-title", { ns: "features" })}
					</Dialog.Title>
					<CatalogueShareImage
						data={data}
						locale={locale}
						navigation={navigation}
						seasonId={seasonId}
						seasonal={seasonal}
					/>
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
