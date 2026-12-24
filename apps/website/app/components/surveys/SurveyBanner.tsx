import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { CloseIcon } from "~/components/InterfaceIcons.js";
import { SurveysIcon } from "~/components/SkyIcons.js";
import { cookieStoreSet } from "~/utility/cookie-store.client";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import { VIEW_LINK_CLASS } from "~/utility/styles.js";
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
		<div className="px-4 pt-4">
			<div className="mx-auto flex w-full max-w-2xl items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-900 dark:bg-blue-950">
				<SurveysIcon className="h-5 w-5 shrink-0 text-blue-500 dark:text-blue-400" />
				<div className="min-w-0 flex-1">
					<p className="text-sm font-medium wrap-break-word text-blue-900 dark:text-blue-200">
						{survey.title}
					</p>
					<div className="text-xs text-blue-700 dark:text-blue-300">
						{t("surveys.banner-description", { ns: "features" })}{" "}
						<EmojiIcon
							className="inline-block h-4 w-4 align-text-bottom"
							emoji={MISCELLANEOUS_EMOJIS.Heart}
						/>
					</div>
				</div>
				<Link className={VIEW_LINK_CLASS} to={`/surveys/${survey.id}`}>
					{t("surveys.take-part", { ns: "features" })}
				</Link>
				<button
					aria-label={t("surveys.dismiss", { ns: "features" })}
					className="-my-1 -me-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-blue-700 transition-colors hover:bg-blue-100 dark:text-blue-300 dark:hover:bg-blue-900/40"
					onClick={dismiss}
					type="button"
				>
					<CloseIcon aria-hidden="true" className="h-4 w-4" />
				</button>
			</div>
		</div>
	);
}
