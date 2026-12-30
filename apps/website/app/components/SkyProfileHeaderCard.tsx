import { clsx } from "clsx";
import type { ReactNode } from "react";
import { PencilIcon } from "./InterfaceIcons.js";
import { SkyProfilesIcon } from "./SkyIcons.js";

interface SkyProfileImagesProps {
	bannerURL: string | null;
	compact?: boolean;
	disabled?: boolean;
	iconURL: string | null;
	name: string | null;
	onBannerUploadClick?: () => void;
	onIconUploadClick?: () => void;
	priority?: boolean;
}

export function SkyProfileImages({
	bannerURL,
	compact = false,
	disabled = false,
	iconURL,
	name,
	onBannerUploadClick,
	onIconUploadClick,
	priority = true,
}: SkyProfileImagesProps) {
	const icon = iconURL ? (
		<img
			alt={name ? `Icon of ${name}.` : "Sky profile icon."}
			className="pointer-events-none size-full rounded-full border-4 border-white object-cover motion-safe:transition-transform motion-safe:group-enabled:group-hover:scale-105"
			loading={priority ? "eager" : "lazy"}
			src={iconURL}
		/>
	) : (
		<span
			className={clsx(
				"flex size-full flex-col items-center justify-center gap-0.5 rounded-full border-4 border-white ring-1 ring-candlelight-700 dark:border-gray-700 dark:ring-candlelight-200",
				onIconUploadClick
					? "bg-candlelight-300 text-xs font-semibold text-slate-900 transition-colors group-enabled:group-hover:bg-candlelight-200 group-enabled:group-active:bg-candlelight-400 group-disabled:bg-gray-100 group-disabled:text-gray-500 dark:group-disabled:bg-gray-900"
					: "bg-amber-50 text-amber-900 dark:bg-slate-800 dark:text-candlelight-200",
			)}
		>
			<SkyProfilesIcon className={onIconUploadClick ? "size-7" : "size-1/2"} />
			{onIconUploadClick && "Add icon"}
		</span>
	);

	return (
		<div className="relative aspect-17/6 w-full shrink-0">
			<img
				alt={bannerURL ? (name ? `Banner of ${name}.` : "Sky profile banner.") : ""}
				className={clsx(
					"pointer-events-none size-full rounded-t-lg object-cover",
					!bannerURL && "bg-[#8bb5df] dark:bg-[#34466d]",
				)}
				fetchPriority={priority ? "high" : undefined}
				loading={priority ? "eager" : "lazy"}
				src={bannerURL ?? "/sky-profile-banner.svg"}
			/>
			{onBannerUploadClick && (
				<button
					aria-label={bannerURL ? "Change banner" : "Upload banner"}
					className="absolute top-3 right-3 z-10 inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/85 text-white shadow-lg transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/50 focus-visible:outline-none enabled:hover:bg-black disabled:cursor-wait disabled:opacity-60"
					disabled={disabled}
					onClick={onBannerUploadClick}
					type="button"
				>
					<PencilIcon className="size-4" />
				</button>
			)}
			<div className={clsx("absolute -bottom-8 left-4", compact ? "size-16" : "size-20")}>
				{onIconUploadClick ? (
					<button
						aria-label={iconURL ? "Change icon" : undefined}
						className="group block size-full rounded-full focus-visible:ring-2 focus-visible:ring-gray-100 disabled:cursor-wait dark:focus-visible:ring-gray-700"
						disabled={disabled}
						onClick={onIconUploadClick}
						type="button"
					>
						{icon}
					</button>
				) : (
					icon
				)}
			</div>
		</div>
	);
}

export default function SkyProfileHeaderCard({
	children,
	...images
}: SkyProfileImagesProps & { children: ReactNode }) {
	return (
		<div className="rounded-lg border border-gray-200 bg-gray-100 shadow-lg dark:border-gray-600 dark:bg-gray-700">
			<SkyProfileImages {...images} />
			<div className="px-4 pt-10 pb-2">{children}</div>
		</div>
	);
}
