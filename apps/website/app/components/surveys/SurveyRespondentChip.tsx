import type { Snowflake } from "@discordjs/core/http-only";
import { clsx } from "clsx";
import { UserChip, type UserChipUser } from "~/components/UserChip.js";
import { SKELETON_CLASS } from "~/utility/styles.js";

export function SurveyRespondentChip({
	loadingRespondentIds,
	respondentId,
	respondents,
}: {
	loadingRespondentIds: ReadonlySet<Snowflake>;
	respondentId: Snowflake;
	respondents: ReadonlyMap<Snowflake, UserChipUser>;
}) {
	return loadingRespondentIds.has(respondentId) ? (
		<span aria-hidden="true" className={clsx(SKELETON_CLASS, "h-6.5 w-28 rounded-full")} />
	) : (
		<UserChip user={respondents.get(respondentId)!} />
	);
}
