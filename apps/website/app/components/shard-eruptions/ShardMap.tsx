import { useState } from "react";
import { useTranslation } from "react-i18next";
import { InfographicPreview } from "~/components/InfographicPreview.js";
import { MapPinIcon } from "~/components/InterfaceIcons.js";
import type { ShardDay } from "~/utility/shard-eruptions.server.js";

export function ShardMap({ shard }: { shard: NonNullable<ShardDay["shard"]> }) {
	const { t } = useTranslation();
	const { url, acknowledgement } = shard.infographic;
	const [failed, setFailed] = useState(false);
	const [open, setOpen] = useState(false);

	return (
		<>
			<button
				aria-haspopup="dialog"
				className="group relative isolate flex aspect-36/25 w-full items-center justify-center overflow-hidden rounded-xl bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 max-lg:mt-1.5 lg:order-1 dark:bg-gray-800"
				onClick={() => setOpen(true)}
				type="button"
			>
				{/* The map sits below the directions. The dialogue shows the full infographic. */}
				{!failed && (
					<img
						alt=""
						className="absolute inset-0 -z-10 size-full scale-[1.14] object-cover object-[center_98%] motion-safe:transition-transform motion-safe:group-hover:scale-[1.18]"
						fetchPriority="high"
						onError={() => setFailed(true)}
						src={url}
					/>
				)}
				<span className="mt-auto mb-1 inline-flex items-center justify-center gap-1 rounded-full bg-gray-950/85 px-2 py-1 text-xs font-semibold text-white shadow-sm group-hover:bg-gray-950 lg:ms-auto lg:me-3 lg:mb-3 lg:gap-1.5 lg:px-3 lg:py-1.5 lg:text-sm lg:[@media(max-height:860px)]:mt-3 lg:[@media(max-height:860px)]:mb-auto">
					<MapPinIcon className="size-3.5 shrink-0" />
					{t("shard-eruption.view-map", { ns: "features" })}
				</span>
			</button>
			{open && (
				<InfographicPreview
					acknowledgement={acknowledgement}
					fullSizeLabel={t("shard-eruption.full-size", { ns: "features" })}
					imageAlt={t("shard-eruption.map-title", {
						ns: "features",
						area: t(`areas.${shard.area}`, { ns: "general" }),
					})}
					imageURL={url}
					onClose={() => setOpen(false)}
					title={t("infographic", { ns: "general" })}
				/>
			)}
		</>
	);
}
