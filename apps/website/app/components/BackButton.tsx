import { useNavigate } from "react-router";
import { ActionLink } from "./ActionButton.js";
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
		<ActionLink
			className="w-fit"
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
			size="small"
			to={to}
			variant="neutral"
		>
			<ArrowLeftIcon aria-hidden="true" className="h-4 w-4" />
			<span>{label}</span>
		</ActionLink>
	);
}
