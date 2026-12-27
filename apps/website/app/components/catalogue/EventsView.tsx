import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
	cataloguePercentage,
	catalogueProgress,
	skyEventFamilies,
} from "@thatskyapplication/utility";
import { eventFamilyYears } from "~/utility/catalogue.js";
import { EventIdToEventTicketEmoji } from "~/utility/emojis.js";
import { SectionCard } from "./SectionCard";

export function EventsView({
	data,
	now,
}: {
	data: ReadonlySet<number>;
	now: Temporal.ZonedDateTime;
}) {
	const { t } = useTranslation();
	const families = useMemo(() => [...skyEventFamilies(now).values()], [now]);

	return (
		<>
			<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
				{families.map((family) => (
					<SectionCard
						emoji={EventIdToEventTicketEmoji[family.latest.id]}
						emptyLabel={t("catalogue.event-no-cosmetics", { ns: "features" })}
						key={family.id}
						note={eventFamilyYears(family.occurrences, t)}
						percentage={cataloguePercentage(catalogueProgress(family.offer, data))}
						title={t(family.latest.name, { ns: "general" })}
						to={`?view=event-family&family=${family.id}`}
					/>
				))}
			</div>
		</>
	);
}
