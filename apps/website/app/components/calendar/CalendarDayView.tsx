import { CalendarDayDetails } from "~/components/calendar/CalendarDayDetails";
import type { CalendarDayDetail, CalendarEntry } from "~/utility/calendar";

export function CalendarDayView({
	allDay,
	detail,
	locale,
	zoneEstimated,
}: {
	allDay: readonly CalendarEntry[];
	detail: CalendarDayDetail;
	locale: string;
	zoneEstimated: boolean;
}) {
	return (
		<div className="rounded-xl border bg-white px-4 py-3 shadow-xl dark:bg-gray-900">
			<CalendarDayDetails
				allDay={allDay}
				locale={locale}
				occurrences={detail.occurrences}
				zoneEstimated={zoneEstimated}
			/>
		</div>
	);
}
