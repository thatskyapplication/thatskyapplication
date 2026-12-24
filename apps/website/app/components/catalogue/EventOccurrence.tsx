import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { Event, EventFamily } from "@thatskyapplication/utility";
import { ExternalLink } from "~/components/ExternalLink";
import { InfoBox } from "~/components/InfoBox";
import { LinkIcon } from "~/components/InterfaceIcons.js";
import { SkeletonText } from "~/components/SkeletonText.js";
import { CARD_CLASS, eventAnchor, eventNameWithYear } from "~/utility/catalogue.js";
import { NOTE_CLASS, VIEW_LINK_CLASS } from "~/utility/styles.js";
import type { DateTimeLabels } from "~/utility/time.js";
import { CatalogueShareDialogue } from "./CatalogueShareDialogue";
import { CatalogueShareEventImage } from "./CatalogueShareEventImage";
import { EverythingButton } from "./EverythingButton";
import { ItemChecklist } from "./ItemChecklist";
import { RemainingCostList } from "./RemainingCostList";

export function EventOccurrence({
	data,
	dateTimeLabels,
	timeZoneEstimated,
	event,
	family,
	locale,
	now,
	showEverythingButton,
}: {
	data: ReadonlySet<number>;
	dateTimeLabels: DateTimeLabels;
	timeZoneEstimated: boolean;
	event: Event;
	family: EventFamily;
	locale: string;
	now: Temporal.ZonedDateTime;
	showEverythingButton: boolean;
}) {
	const { t } = useTranslation();
	const nameWithYear = eventNameWithYear(event, t);

	const otherEventsHaveItems = family.occurrences.some(
		({ id, offer }) => id !== event.id && offer.length > 0,
	);

	const timeRange = t(event.endUnconfirmed ? "time-range-end-unconfirmed" : "time-range", {
		ns: "general",
		start: dateTimeLabels[event.start.epochMilliseconds],
		end: dateTimeLabels[event.end.epochMilliseconds],
	});

	return (
		<div
			className={clsx(
				CARD_CLASS,
				"flex scroll-mt-[calc(var(--site-top-bar-height,0px)+1rem)] flex-col gap-3",
			)}
			id={eventAnchor(event.id)}
		>
			<div className="flex flex-wrap items-start justify-between gap-2">
				<div className="min-w-0">
					<h2 className="group text-lg font-semibold text-gray-900 dark:text-gray-100">
						<Link
							className="inline-flex flex-wrap items-center gap-2 text-inherit no-underline hover:underline"
							to={`?view=event-family&family=${event.family}#${eventAnchor(event.id)}`}
						>
							{event.start.year}
							{event.name === family.latest.name ? null : (
								<span className="text-sm font-normal text-gray-600 dark:text-gray-400">
									{t(event.name, { ns: "general" })}
								</span>
							)}
							<LinkIcon
								aria-hidden="true"
								className="h-4 w-4 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100"
							/>
						</Link>
					</h2>
					<p className={NOTE_CLASS}>
						{timeZoneEstimated ? <SkeletonText>{timeRange}</SkeletonText> : timeRange}
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					{event.offer.length > 0 && otherEventsHaveItems && (
						<CatalogueShareDialogue>
							<CatalogueShareEventImage
								data={data}
								eventId={event.id}
								locale={locale}
								name={nameWithYear}
								now={now}
							/>
						</CatalogueShareDialogue>
					)}
					<ExternalLink
						aria-label={`${nameWithYear} ${t("wiki", { ns: "general" })}`}
						className={clsx(VIEW_LINK_CLASS, "inline-flex items-center gap-1")}
						href={t(`event-wiki.${event.id}`, { ns: "general" })}
						icon
						iconClassName="h-3 w-3"
					>
						{t("wiki", { ns: "general" })}
					</ExternalLink>
				</div>
			</div>

			{event.endUnconfirmed && <InfoBox>{t("end-unconfirmed", { ns: "general" })}</InfoBox>}

			<RemainingCostList data={data} items={event.offer} locale={locale} />

			{event.offer.length > 0 ? (
				<ItemChecklist data={data} items={event.offer} locale={locale} />
			) : (
				<p className="text-base text-gray-600 dark:text-gray-400">
					{t("catalogue.event-no-cosmetics", { ns: "features" })}
				</p>
			)}

			{event.offerInfographicURL ? (
				<img
					alt={t(event.name, { ns: "general" })}
					className="mx-auto aspect-square w-full max-w-xl rounded-lg object-contain"
					loading="lazy"
					src={event.offerInfographicURL}
				/>
			) : null}

			{showEverythingButton && <EverythingButton data={data} items={event.offer} />}
		</div>
	);
}
