import type { EventFamily } from "@thatskyapplication/utility";
import type { DateTimeLabels } from "~/utility/time.js";
import { EventFamilyHeader } from "./EventFamilyHeader";
import { EventOccurrence } from "./EventOccurrence";

export function EventFamilyView({
	data,
	dateTimeLabels,
	family,
	locale,
	now,
	showEverythingButton,
	timeZoneEstimated,
}: {
	data: ReadonlySet<number>;
	dateTimeLabels: DateTimeLabels;
	family: EventFamily;
	locale: string;
	now: Temporal.ZonedDateTime;
	showEverythingButton: boolean;
	timeZoneEstimated: boolean;
}) {
	const { occurrences } = family;

	return (
		<>
			<EventFamilyHeader data={data} family={family} locale={locale} now={now} />

			{occurrences.map((event) => (
				<EventOccurrence
					data={data}
					dateTimeLabels={dateTimeLabels}
					timeZoneEstimated={timeZoneEstimated}
					event={event}
					family={family}
					key={event.id}
					locale={locale}
					now={now}
					showEverythingButton={showEverythingButton}
				/>
			))}
		</>
	);
}
