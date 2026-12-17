import { SkeletonText } from "~/components/SkeletonText.js";

export function SurveyDates({
	closedLabel,
	openedLabel,
	timeZoneEstimated,
}: {
	closedLabel: string | null;
	openedLabel: string | null;
	timeZoneEstimated: boolean;
}) {
	return (
		<>
			{openedLabel !== null && (
				<span>
					Opened {timeZoneEstimated ? <SkeletonText>{openedLabel}</SkeletonText> : openedLabel}
				</span>
			)}
			{closedLabel !== null && (
				<span>
					Closed {timeZoneEstimated ? <SkeletonText>{closedLabel}</SkeletonText> : closedLabel}
				</span>
			)}
		</>
	);
}
