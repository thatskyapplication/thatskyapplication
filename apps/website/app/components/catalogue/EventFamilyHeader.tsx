import { useTranslation } from "react-i18next";
import type { EventFamily } from "@thatskyapplication/utility";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { ExternalLink } from "~/components/ExternalLink";
import { eventNameWithYear } from "~/utility/catalogue.js";
import { EventIdToEventTicketEmoji } from "~/utility/emojis.js";
import { NOTE_CLASS } from "~/utility/styles.js";
import { CatalogueShareDialogue } from "./CatalogueShareDialogue";
import { CatalogueShareEventFamilyImage } from "./CatalogueShareEventFamilyImage";
import { CatalogueShareEventImage } from "./CatalogueShareEventImage";

export function EventFamilyHeader({
	data,
	family,
	locale,
	now,
}: {
	data: ReadonlySet<number>;
	family: EventFamily;
	locale: string;
	now: Temporal.ZonedDateTime;
}) {
	const { t } = useTranslation();
	const { latest } = family;
	const currentName = t(latest.name, { ns: "general" });
	const eventTicketEmoji = EventIdToEventTicketEmoji[latest.id];
	const [, ...otherNames] = family.names.keys();
	const [event, ...otherEvents] = family.occurrences.filter(({ offer }) => offer.length > 0);

	return (
		<div className="flex flex-wrap items-start justify-between gap-3">
			<div>
				<h1 className="inline-flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
					{eventTicketEmoji ? <EmojiIcon className="h-6 w-6" emoji={eventTicketEmoji} /> : null}
					<ExternalLink href={t(`event-wiki.${latest.id}`, { ns: "general" })} icon>
						{currentName}
					</ExternalLink>
				</h1>
				{otherNames.length > 0 && (
					<p className={NOTE_CLASS}>
						{t("catalogue.event-family-also-known-as", {
							ns: "features",
							names: new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(
								otherNames.map((name) => t(name, { ns: "general" })),
							),
						})}
					</p>
				)}
			</div>
			{event && (
				<CatalogueShareDialogue>
					{otherEvents.length > 0 ? (
						<CatalogueShareEventFamilyImage
							data={data}
							familyId={family.id}
							locale={locale}
							name={currentName}
							now={now}
						/>
					) : (
						<CatalogueShareEventImage
							data={data}
							eventId={event.id}
							locale={locale}
							name={eventNameWithYear(event, t)}
							now={now}
						/>
					)}
				</CatalogueShareDialogue>
			)}
		</div>
	);
}
