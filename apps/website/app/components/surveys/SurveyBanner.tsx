import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActionLink } from "~/components/ActionButton.js";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { CloseIcon } from "~/components/InterfaceIcons.js";
import { SurveysIcon } from "~/components/SkyIcons.js";
import { cookieStoreSet } from "~/utility/cookie-store.client";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import {
	SURVEY_COOKIE_MAX_AGE,
	SURVEY_DISMISSED_COOKIE_VALUE,
	surveyCookieName,
} from "~/utility/surveys.js";

export function SurveyBanner({ survey }: { survey: { id: number; title: string } }) {
	const { t } = useTranslation();
	const [dismissed, setDismissed] = useState(false);

	if (dismissed) {
		return null;
	}

	const dismiss = () => {
		setDismissed(true);

		void cookieStoreSet({
			maxAge: SURVEY_COOKIE_MAX_AGE,
			name: surveyCookieName(survey.id),
			value: SURVEY_DISMISSED_COOKIE_VALUE,
		});
	};

	return (
		<aside aria-label={survey.title} className="p-4">
			<div className="mx-auto grid max-w-2xl grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl border border-candlelight-700/50 bg-linear-to-r from-candlelight-300 to-amber-50 px-4 py-3 sm:grid-cols-[auto_1fr_auto_auto] dark:border-sky-300/40 dark:from-sky-800 dark:to-sky-950">
				<SurveysIcon className="size-7 text-amber-900 dark:text-sky-200" />
				<div className="min-w-0">
					<p className="text-sm font-semibold wrap-anywhere text-slate-900 dark:text-white">
						{survey.title}
					</p>
					<div className="text-xs text-slate-700 dark:text-sky-100">
						{t("surveys.banner-description", { ns: "features" })}{" "}
						<EmojiIcon
							className="inline-block h-4 w-4 align-text-bottom"
							emoji={MISCELLANEOUS_EMOJIS.Heart}
						/>
					</div>
				</div>
				<ActionLink
					className="text-center max-sm:col-span-full"
					size="small"
					to={`/surveys/${survey.id}`}
					variant="primary"
				>
					{t("surveys.take-part", { ns: "features" })}
				</ActionLink>
				<button
					aria-label={t("surveys.dismiss", { ns: "features" })}
					className="button-focus -me-2 inline-flex size-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-black/5 max-sm:col-start-3 max-sm:row-start-1 dark:text-sky-100 dark:hover:bg-white/10"
					onClick={dismiss}
					type="button"
				>
					<CloseIcon aria-hidden="true" className="h-4 w-4" />
				</button>
			</div>
		</aside>
	);
}
