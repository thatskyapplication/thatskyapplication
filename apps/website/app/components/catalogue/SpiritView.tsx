import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import {
	type catalogueWingBuffNavigation,
	friendshipTreeFor,
	friendshipTreeToItems,
	friendshipTreeVariants,
	KINGDOM,
	type Spirit,
} from "@thatskyapplication/utility";
import { ExternalLink } from "~/components/ExternalLink";
import { spiritQuery, TREE_COLUMN_CLASS } from "~/utility/catalogue.js";
import { NOTE_CLASS, VIEW_LINK_CLASS } from "~/utility/styles.js";
import { EverythingButton } from "./EverythingButton";
import { FriendshipTree } from "./FriendshipTree";
import { FriendshipTreeCarousel } from "./FriendshipTreeCarousel";

export function SpiritView({
	data,
	locale,
	showEverythingButton,
	spirit,
	wingBuffNavigation,
}: {
	data: ReadonlySet<number>;
	locale: string;
	showEverythingButton: boolean;
	spirit: Spirit;
	wingBuffNavigation: ReturnType<typeof catalogueWingBuffNavigation> | null;
}) {
	const { t } = useTranslation();
	const isGuideSpirit = spirit.isGuideSpirit();

	const variants = friendshipTreeVariants(spirit);
	const friendshipTrees = (wingBuffNavigation ? variants.toReversed() : variants).map(
		(variant) => ({
			variant,
			tree: friendshipTreeFor(spirit, variant)!,
		}),
	);

	const items = friendshipTrees.flatMap(({ tree }) => friendshipTreeToItems(tree));
	const spiritName = t(`spirits.${spirit.id}`, { ns: "general" });
	const { previous: before, next: after } =
		wingBuffNavigation ?? KINGDOM.adjacentSpirits(spirit.id);
	const [onlyFriendshipTree] = friendshipTrees;
	let friendshipTreeContent: ReactNode;

	if (friendshipTrees.length > 1) {
		friendshipTreeContent = (
			<FriendshipTreeCarousel
				accessibleLabel={t("spirits.friendship-trees", { ns: "features" })}
				key={spirit.id}
			>
				{friendshipTrees.map(({ variant, tree }) => (
					<div className={TREE_COLUMN_CLASS} key={variant}>
						<FriendshipTree
							data={data}
							label={t(`spirits.friendship-tree-${variant}`, { ns: "features" })}
							locale={locale}
							spirit={spirit}
							tree={tree}
						/>
					</div>
				))}
			</FriendshipTreeCarousel>
		);
	} else if (onlyFriendshipTree) {
		friendshipTreeContent = (
			<FriendshipTree data={data} locale={locale} spirit={spirit} tree={onlyFriendshipTree.tree} />
		);
	} else {
		friendshipTreeContent = (
			<p className="text-base text-gray-600 dark:text-gray-400">
				{t(`catalogue.spirit-kind-no-friendship-tree.${spirit.kind}`, { ns: "features" })}
			</p>
		);
	}

	return (
		<>
			<h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
				<ExternalLink href={t(`spirit-wiki.${spirit.id}`, { ns: "general" })} icon>
					{spiritName}
				</ExternalLink>
			</h1>

			{isGuideSpirit && spirit.friendshipTrees.seasonal.inProgress && (
				<p className={NOTE_CLASS}>
					{t(`catalogue.spirit-kind-not-fully-revealed.${spirit.kind}`, { ns: "features" })}
				</p>
			)}

			{friendshipTreeContent}

			<div className="flex flex-wrap items-center gap-2">
				{before && (
					<Link className={VIEW_LINK_CLASS} to={spiritQuery(before.id, wingBuffNavigation?.filter)}>
						← {t("catalogue.spirit-previous-spirit", { ns: "features" })}
					</Link>
				)}
				{after && (
					<Link className={VIEW_LINK_CLASS} to={spiritQuery(after.id, wingBuffNavigation?.filter)}>
						{t("catalogue.spirit-next-spirit", { ns: "features" })} →
					</Link>
				)}
			</div>

			{showEverythingButton && <EverythingButton data={data} items={items} />}
		</>
	);
}
