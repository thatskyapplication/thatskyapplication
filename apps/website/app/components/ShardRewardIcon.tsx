import { useTranslation } from "react-i18next";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";

export function ShardRewardIcon({
	animated = false,
	className,
	strong,
}: {
	animated?: boolean;
	className?: string | undefined;
	strong: boolean;
}) {
	const { t } = useTranslation();

	return (
		<EmojiIcon
			animate={animated}
			className={className}
			emoji={strong ? MISCELLANEOUS_EMOJIS.AscendedCandle : MISCELLANEOUS_EMOJIS.Light}
			label={t(strong ? "ascended-candles" : "light", { ns: "general" })}
		/>
	);
}
