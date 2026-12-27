import { Popover } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";

interface ToggletipProps {
	children: ReactElement;
	content: ReactNode;
}

export function Toggletip({ children, content }: ToggletipProps) {
	return (
		<Popover.Root
			onOpenChange={(open, eventDetails) => {
				if (
					open &&
					eventDetails.reason === "trigger-press" &&
					eventDetails.event.target instanceof Element &&
					eventDetails.event.target.closest("a")
				) {
					eventDetails.cancel();
				}
			}}
		>
			<Popover.Trigger nativeButton={children.type === "button"} render={children} />
			<Popover.Portal>
				<Popover.Positioner className="z-50" collisionPadding={8} side="top" sideOffset={6}>
					<Popover.Popup
						className="max-w-[min(var(--container-xs),var(--available-width))] rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 shadow-lg dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
						initialFocus={false}
					>
						{content}
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}
