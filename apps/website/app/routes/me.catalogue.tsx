import { clsx } from "clsx";
import { type ReactNode, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { type ShouldRevalidateFunctionArgs, useSearchParams } from "react-router";
import {
	CATALOGUE_WING_BUFF_FILTERS,
	catalogueWingBuffNavigation,
	CLOTHING_SHOP,
	fetchCataloguePacket,
	fetchNestingWorkshop,
	hideCatalogueIntroduction,
	isEventFamilyId,
	LOYALTY,
	NESTING_WORKSHOP,
	SECRET_AREA,
	type SeasonIds,
	type SpiritIds,
	STARTER_PACKS,
	returningSpiritsSchedule,
	resolveNestingWorkshopItems,
	shouldDisplayCatalogueIntroduction,
	shouldShowCatalogueEverythingButton,
	skyEventFamilies,
	skyNow,
	skySeasons,
	skyWebStoreURL,
	spirits,
	TIME_ZONE,
	CatalogueCollection,
	CatalogueCollectionToLocaleKey,
} from "@thatskyapplication/utility";
import { BackButton } from "~/components/BackButton";
import { Breadcrumb } from "~/components/Breadcrumb";
import { CatalogueSearch } from "~/components/catalogue/CatalogueSearch";
import { CollectionView } from "~/components/catalogue/CollectionView";
import { EldersView } from "~/components/catalogue/EldersView";
import { EventFamilyView } from "~/components/catalogue/EventFamilyView";
import { EventsView } from "~/components/catalogue/EventsView";
import { RealmsView } from "~/components/catalogue/RealmsView";
import { ReturningSpiritsView } from "~/components/catalogue/ReturningSpiritsView";
import { SeasonsView } from "~/components/catalogue/SeasonsView";
import { SeasonView } from "~/components/catalogue/SeasonView";
import { SpiritView } from "~/components/catalogue/SpiritView";
import { StartView } from "~/components/catalogue/StartView";
import { TotalSpentView } from "~/components/catalogue/TotalSpentView";
import { WingBuffsView } from "~/components/catalogue/WingBuffsView";
import { ExternalLink } from "~/components/ExternalLink";
import { SitePage } from "~/components/PageLayout";
import database from "~/database.server";
import { useCurrentTimestamp, useSkyDailyResetRevalidator } from "~/hooks/use-current-timestamp.js";
import { parseCosmetics, realmAnchor, wingBuffsQuery } from "~/utility/catalogue.js";
import { requireDiscordAuthentication } from "~/utility/functions.server.js";
import { VIEW_LINK_CLASS } from "~/utility/styles.js";
import { dateTimeLabels } from "~/utility/time.js";
import { getTimePreferences } from "~/utility/time.server.js";
import type { Route } from "./+types/me.catalogue.js";

function viewTimestamps(searchParams: URLSearchParams, now: Temporal.ZonedDateTime) {
	switch (searchParams.get("view")) {
		case "season": {
			const season = skySeasons(now).get(Number(searchParams.get("season")) as SeasonIds);
			return season ? [season.start.epochMilliseconds, season.end.epochMilliseconds] : [];
		}
		case "event-family": {
			const family = Number(searchParams.get("family"));
			const eventFamily = isEventFamilyId(family) ? skyEventFamilies(now).get(family) : undefined;

			return eventFamily
				? eventFamily.occurrences.flatMap((event) => [
						event.start.epochMilliseconds,
						event.end.epochMilliseconds,
					])
				: [];
		}
		case "returning-spirits":
			return returningSpiritsSchedule(now).flatMap(({ start, end }) => [
				start.epochMilliseconds,
				end.epochMilliseconds,
			]);
		default:
			return [];
	}
}

export const loader = async ({ request, context, url }: Route.LoaderArgs) => {
	const { locale, timeZone, timeZoneEstimated, hour12 } = getTimePreferences(request, context);
	const { discordUser } = requireDiscordAuthentication({ context, request, url });
	const now = skyNow();

	const [cataloguePacket, nestingWorkshopPacket] = await Promise.all([
		fetchCataloguePacket(database, discordUser.id),
		url.searchParams.get("view") === "nesting-workshop"
			? fetchNestingWorkshop(database, now.toPlainDate())
			: null,
	]);

	return {
		data: cataloguePacket?.data ?? [],
		dateTimeLabels: dateTimeLabels(viewTimestamps(url.searchParams, now), {
			locale,
			timeZone,
			hour12,
		}),
		displayIntroduction: shouldDisplayCatalogueIntroduction(cataloguePacket),
		locale,
		nestingWorkshop: nestingWorkshopPacket?.cosmetics ?? [],
		now: now.epochMilliseconds,
		showEverythingButton: shouldShowCatalogueEverythingButton(cataloguePacket),
		timeZoneEstimated,
	};
};

export const action = async ({ context, request, url }: Route.ActionArgs) => {
	const { discordUser } = requireDiscordAuthentication({ context, request, url });

	const formData = await request.formData();
	const intent = formData.get("intent");

	if (intent === "hide-introduction") {
		await hideCatalogueIntroduction(database, discordUser.id);
		return;
	}

	if (intent === "settings-everything") {
		await database
			.insertInto("catalogue")
			.values({
				last_updated_at: new Date(),
				show_everything_button: formData.get("enabled") === "true",
				user_id: discordUser.id,
			})
			.onConflict((oc) =>
				oc.column("user_id").doUpdateSet((eb) => ({
					last_updated_at: eb.ref("excluded.last_updated_at"),
					show_everything_button: eb.ref("excluded.show_everything_button"),
				})),
			)
			.execute();

		return;
	}

	if (intent !== "set-items") {
		throw new Response("Unknown intent.", { status: 400 });
	}

	const cosmetics = parseCosmetics(formData.get("cosmetics"));

	if (!cosmetics) {
		throw new Response("Could not parse items to set.", { status: 400 });
	}

	const submittedCosmetics = new Set(cosmetics);
	const owned = formData.get("owned") === "true";

	await database.transaction().execute(async (transaction) => {
		await transaction
			.insertInto("catalogue")
			.values({ last_updated_at: new Date(), user_id: discordUser.id })
			.onConflict((oc) => oc.column("user_id").doNothing())
			.execute();

		const cataloguePacket = await transaction
			.selectFrom("catalogue")
			.select("data")
			.where("user_id", "=", discordUser.id)
			.forUpdate()
			.executeTakeFirstOrThrow();

		const existing: ReadonlySet<number> = new Set(cataloguePacket.data);
		const data = owned
			? existing.union(submittedCosmetics)
			: existing.difference(submittedCosmetics);

		await transaction
			.updateTable("catalogue")
			.set({ data: [...data], last_updated_at: new Date() })
			.where("user_id", "=", discordUser.id)
			.execute();
	});

	return;
};

export function headers() {
	return { "Cache-Control": "no-store" };
}

function loaderSearchParameters(url: URL) {
	const parameters = new URLSearchParams(url.search);
	parameters.delete("filter");
	return parameters.toString();
}

export function shouldRevalidate({
	currentUrl,
	defaultShouldRevalidate,
	formMethod,
	nextUrl,
}: ShouldRevalidateFunctionArgs) {
	return formMethod === undefined &&
		currentUrl.pathname === nextUrl.pathname &&
		currentUrl.searchParams.get("view") === "wing-buffs" &&
		currentUrl.searchParams.get("filter") !== nextUrl.searchParams.get("filter") &&
		loaderSearchParameters(currentUrl) === loaderSearchParameters(nextUrl)
		? false
		: defaultShouldRevalidate;
}

export default function Catalogue({ loaderData }: Route.ComponentProps) {
	const {
		data: dataArray,
		dateTimeLabels,
		displayIntroduction,
		locale,
		nestingWorkshop,
		now: nowMillis,
		showEverythingButton,
		timeZoneEstimated,
	} = loaderData;
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();
	const currentTimestamp = useCurrentTimestamp(nowMillis);
	useSkyDailyResetRevalidator(currentTimestamp, nowMillis);
	const data = useMemo(() => new Set(dataArray), [dataArray]);
	const now = useMemo(
		() => Temporal.Instant.fromEpochMilliseconds(nowMillis).toZonedDateTimeISO(TIME_ZONE),
		[nowMillis],
	);
	const view = searchParams.get("view");
	const myAreaLink = { label: t("my-area", { ns: "general" }), to: "/me" };
	const catalogueLink = {
		label: t("catalogue.main-title", { ns: "features" }),
		to: "/me/catalogue",
	};
	const trail = [myAreaLink, catalogueLink];
	let title: string | null = null;
	let externalLink: { href: string; label: string } | null = null;
	let content: ReactNode = null;

	switch (view) {
		case "wing-buffs":
			title = t("wing-buffs", { ns: "general" });
			content = <WingBuffsView data={data} now={now} />;
			break;
		case "realms":
			title = t("catalogue.standard-spirits", { ns: "features" });
			content = (
				<RealmsView data={data} locale={locale} showEverythingButton={showEverythingButton} />
			);
			break;
		case "elders":
			title = t("catalogue.elders", { ns: "features" });
			content = (
				<EldersView data={data} locale={locale} showEverythingButton={showEverythingButton} />
			);
			break;
		case "seasons":
			title = t("season-plural", { ns: "general" });
			content = <SeasonsView data={data} now={now} />;
			break;
		case "season": {
			const season = skySeasons(now).get(Number(searchParams.get("season")) as SeasonIds);

			if (season) {
				trail.push({ label: t("season-plural", { ns: "general" }), to: "?view=seasons" });
				title = t(`seasons.${season.id}`, { ns: "general" });
				content = (
					<SeasonView
						data={data}
						dateTimeLabels={dateTimeLabels}
						locale={locale}
						now={now}
						seasonId={season.id}
						showEverythingButton={showEverythingButton}
						timeZoneEstimated={timeZoneEstimated}
					/>
				);
			}

			break;
		}
		case "events":
			title = t("events", { ns: "general" });
			content = <EventsView data={data} now={now} />;
			break;
		case "event-family": {
			const family = Number(searchParams.get("family"));
			const eventFamily = isEventFamilyId(family) ? skyEventFamilies(now).get(family) : undefined;

			if (eventFamily) {
				trail.push({ label: t("events", { ns: "general" }), to: "?view=events" });
				title = t(eventFamily.latest.name, { ns: "general" });
				content = (
					<EventFamilyView
						data={data}
						dateTimeLabels={dateTimeLabels}
						family={eventFamily}
						locale={locale}
						now={now}
						showEverythingButton={showEverythingButton}
						timeZoneEstimated={timeZoneEstimated}
					/>
				);
			}

			break;
		}
		case "spirit": {
			const spirit = spirits(now).get(Number(searchParams.get("spirit")) as SpiritIds);

			if (spirit) {
				const wingBuffFilter = CATALOGUE_WING_BUFF_FILTERS.find(
					(filter) => filter === searchParams.get("wing-buffs"),
				);

				const wingBuffNavigation = wingBuffFilter
					? catalogueWingBuffNavigation(spirit.id, wingBuffFilter, data, now)
					: null;

				if (wingBuffNavigation) {
					trail.push({
						label: t("wing-buffs", { ns: "general" }),
						to: wingBuffsQuery(wingBuffNavigation.filter, wingBuffNavigation.returnTo?.id),
					});
				} else if (spirit.isStandardSpirit()) {
					trail.push(
						{ label: t("catalogue.standard-spirits", { ns: "features" }), to: "?view=realms" },
						{
							label: t(`realms.${spirit.realm}`, { ns: "general" }),
							to: `?view=realms#${realmAnchor(spirit.realm)}`,
						},
					);
				} else if (spirit.isElderSpirit()) {
					trail.push({ label: t("catalogue.elders", { ns: "features" }), to: "?view=elders" });
				} else {
					trail.push(
						{ label: t("season-plural", { ns: "general" }), to: "?view=seasons" },
						{
							label: t(`seasons.${spirit.seasonId}`, { ns: "general" }),
							to: `?view=season&season=${spirit.seasonId}`,
						},
					);
				}

				title = t(`spirits.${spirit.id}`, { ns: "general" });
				content = (
					<SpiritView
						data={data}
						locale={locale}
						showEverythingButton={showEverythingButton}
						spirit={spirit}
						wingBuffNavigation={wingBuffNavigation}
					/>
				);
			}

			break;
		}
		case "returning-spirits":
			title = t("returning-spirits", { ns: "general" });
			content = (
				<ReturningSpiritsView
					data={data}
					dateTimeLabels={dateTimeLabels}
					locale={locale}
					now={now}
					timeZoneEstimated={timeZoneEstimated}
				/>
			);
			break;
		case "starter-packs":
			title = t("catalogue.starter-packs", { ns: "features" });
			content = (
				<CollectionView
					collection={STARTER_PACKS}
					data={data}
					locale={locale}
					showEverythingButton={showEverythingButton}
				/>
			);
			break;
		case "secret-area":
			title = t("catalogue.secret-area", { ns: "features" });
			content = (
				<CollectionView
					collection={SECRET_AREA}
					data={data}
					locale={locale}
					showEverythingButton={showEverythingButton}
				/>
			);
			break;
		case "clothing-shop":
			title = t("catalogue.clothing-shop", { ns: "features" });
			content = (
				<CollectionView
					collection={CLOTHING_SHOP}
					data={data}
					locale={locale}
					showEverythingButton={showEverythingButton}
				/>
			);
			break;
		case "nesting-workshop":
			title = t(CatalogueCollectionToLocaleKey[CatalogueCollection.NestingWorkshop]);
			content = (
				<CollectionView
					collection={NESTING_WORKSHOP}
					data={data}
					featured={{
						items: resolveNestingWorkshopItems(nestingWorkshop),
						title: t("this-week", { ns: "general" }),
					}}
					locale={locale}
					showEverythingButton={showEverythingButton}
				/>
			);
			break;
		case "loyalty":
			title = t("catalogue.loyalty", { ns: "features" });
			externalLink = { href: skyWebStoreURL(locale), label: t("web-store", { ns: "general" }) };
			content = (
				<CollectionView
					collection={LOYALTY}
					data={data}
					locale={locale}
					showEverythingButton={showEverythingButton}
				/>
			);
			break;
		case "total-spent":
			title = t("catalogue.total-spent", { ns: "features" });
			content = <TotalSpentView data={data} locale={locale} now={now} />;
			break;
		default:
	}

	const parentLink = trail.at(-1)!;

	return (
		<SitePage>
			<div className="grid w-full grid-cols-[1fr_min(var(--container-5xl),100%)_1fr] gap-y-5 [&>:not([data-full-bleed])]:col-start-2">
				{title === null ? (
					<>
						<Breadcrumb current={catalogueLink.label} trail={[myAreaLink]} />

						<StartView
							data={data}
							displayIntroduction={displayIntroduction}
							locale={locale}
							now={now}
							showEverythingButton={showEverythingButton}
						/>
					</>
				) : (
					<>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<Breadcrumb current={title} trail={trail} />
							{externalLink && (
								<ExternalLink
									className={clsx(VIEW_LINK_CLASS, "inline-flex items-center gap-1.5")}
									href={externalLink.href}
									icon
								>
									{externalLink.label}
								</ExternalLink>
							)}
						</div>

						<CatalogueSearch now={now} />

						{content}

						<BackButton label={parentLink.label} to={parentLink.to} />
					</>
				)}
			</div>
		</SitePage>
	);
}
