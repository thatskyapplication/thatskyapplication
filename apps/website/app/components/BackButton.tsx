import { Link, useNavigate } from "react-router";
import { ArrowLeftIcon } from "./InterfaceIcons.js";

export function BackButton({
	label,
	restorePreviousLocation = false,
	to,
}: {
	label: string;
	restorePreviousLocation?: boolean;
	to: string;
}) {
	const navigate = useNavigate();

	return (
		<Link
			className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100/50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-900/50"
			onClick={(event) => {
				if (
					restorePreviousLocation &&
					event.button === 0 &&
					!event.altKey &&
					!event.ctrlKey &&
					!event.metaKey &&
					!event.shiftKey
				) {
					event.preventDefault();
					void navigate(-1);
				}
			}}
			to={to}
		>
			<ArrowLeftIcon aria-hidden="true" className="h-4 w-4" />
			{label}
		</Link>
	);
}
