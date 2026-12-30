import { clsx } from "clsx";
import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Form, Link, useSearchParams } from "react-router";
import { PASSWORD_MANAGER_IGNORE_ATTRIBUTES } from "~/utility/password-manager.js";
import { ActionButton, ActionLink } from "./ActionButton.js";
import {
	ChevronLeftIcon,
	ChevronRightIcon,
	ChevronsLeftIcon,
	ChevronsRightIcon,
} from "./InterfaceIcons.js";

interface PaginationDates {
	label: (page: number) => string;
	url: (page: number) => string;
}

interface PaginationProps {
	currentPage: number;
	dates?: PaginationDates;
	excludeSearchParameters?: readonly string[];
	maximumPage: number;
	minimumPage?: number;
	preventScrollReset?: boolean;
}

const EMPTY_SEARCH_PARAMETERS: readonly string[] = [];

const CONTROL_CLASS_NAME = "min-h-10 min-w-10 sm:min-h-12 sm:w-auto sm:px-3" as const;

const CURRENT_PAGE_CLASS_NAME =
	"h-11 rounded-full border border-candlelight-700 bg-candlelight-300 text-base leading-normal font-semibold text-slate-900 tabular-nums shadow-sm sm:h-14 sm:px-4 sm:text-lg dark:border-amber-100/80" as const;

const PAGE_LINK_CLASS_NAME =
	"button-focus inline-flex h-9 min-w-(--pagination-page-width) items-center justify-center rounded-full px-2 text-sm font-medium tabular-nums transition-colors hover:bg-white sm:h-10 sm:min-w-(--pagination-page-width-sm) sm:px-3 sm:text-base dark:hover:bg-slate-700" as const;

interface PaginationControlProps {
	"aria-label": string;
	children: ReactNode;
	disabled?: boolean;
	preventScrollReset?: boolean;
	to: string;
}

function PaginationControl({
	"aria-label": ariaLabel,
	children,
	disabled = false,
	preventScrollReset = false,
	to,
}: PaginationControlProps) {
	return disabled ? (
		<ActionButton
			aria-label={ariaLabel}
			className={CONTROL_CLASS_NAME}
			disabled
			size="icon"
			variant="neutral"
		>
			{children}
		</ActionButton>
	) : (
		<ActionLink
			aria-label={ariaLabel}
			className={CONTROL_CLASS_NAME}
			preventScrollReset={preventScrollReset}
			size="icon"
			to={to}
			variant="neutral"
		>
			{children}
		</ActionLink>
	);
}

export default function Pagination({
	currentPage,
	dates,
	excludeSearchParameters = EMPTY_SEARCH_PARAMETERS,
	maximumPage,
	minimumPage = 1,
	preventScrollReset = false,
}: PaginationProps) {
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();
	const excludedSearchParameters = new Set(excludeSearchParameters);

	const createPageURL =
		dates?.url ??
		((page: number) => {
			const params = new URLSearchParams(searchParams);

			for (const parameter of excludedSearchParameters) {
				params.delete(parameter);
			}

			params.set("page", page.toString());
			return `?${params.toString()}`;
		});

	const back2 = currentPage - 2;
	const back1 = currentPage - 1;
	const next1 = currentPage + 1;
	const next2 = currentPage + 2;
	const absoluteMaximumPage = Math.max(Math.abs(maximumPage), Math.abs(minimumPage));
	const maximumDigitLength = absoluteMaximumPage.toString().length;
	const maximumInputLength = minimumPage < 0 ? maximumDigitLength + 1 : maximumDigitLength;
	const neighbourClassName = dates ? "hidden lg:block" : "hidden sm:block";
	const previousDisabled = currentPage <= minimumPage;
	const nextDisabled = currentPage >= maximumPage;
	const paginationStyle = dates
		? undefined
		: ({
				"--pagination-current-width": `max(3.5rem, calc(${maximumInputLength}ch + 1.5rem))`,
				"--pagination-current-width-sm": `max(5rem, calc(${maximumInputLength}ch + 3rem))`,
				"--pagination-page-width": `max(2.75rem, calc(${maximumInputLength}ch + 1rem))`,
				"--pagination-page-width-sm": `max(3.5rem, calc(${maximumInputLength}ch + 2rem))`,
			} as CSSProperties);
	const hiddenSearchParameterOccurrences = new Map<string, number>();
	const hiddenSearchParameters: { key: string; name: string; value: string }[] = [];

	for (const [name, value] of searchParams.entries()) {
		if (name === "page" || excludedSearchParameters.has(name)) {
			continue;
		}

		const parameterKey = JSON.stringify([name, value]);
		const occurrence = hiddenSearchParameterOccurrences.get(parameterKey) ?? 0;
		hiddenSearchParameterOccurrences.set(parameterKey, occurrence + 1);
		hiddenSearchParameters.push({ key: JSON.stringify([name, value, occurrence]), name, value });
	}

	return (
		<nav
			aria-label={t(dates ? "pagination.dates-label" : "pagination.label", { ns: "general" })}
			className="mt-6 flex justify-center sm:mt-8"
			style={paginationStyle}
		>
			<ul className="flex max-w-full flex-wrap items-center justify-center gap-1 sm:gap-2">
				<li>
					<PaginationControl
						aria-label={t(
							dates ? "pagination.go-to-earliest-date" : "pagination.go-to-first-page",
							{ ns: "general" },
						)}
						disabled={previousDisabled}
						preventScrollReset={preventScrollReset}
						to={createPageURL(minimumPage)}
					>
						<ChevronsLeftIcon aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
						<span className="hidden md:block">
							{t(dates ? "pagination.earliest" : "pagination.start", { ns: "general" })}
						</span>
					</PaginationControl>
				</li>
				<li>
					<PaginationControl
						aria-label={t(
							dates ? "pagination.go-to-previous-day" : "pagination.go-to-previous-page",
							{ ns: "general" },
						)}
						disabled={previousDisabled}
						preventScrollReset={preventScrollReset}
						to={createPageURL(back1)}
					>
						<ChevronLeftIcon aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
					</PaginationControl>
				</li>
				{!dates && back2 >= minimumPage && (
					<li className={neighbourClassName}>
						<Link
							aria-label={t("pagination.go-to-page", { ns: "general", page: back2 })}
							className={PAGE_LINK_CLASS_NAME}
							preventScrollReset={preventScrollReset}
							to={createPageURL(back2)}
						>
							{back2}
						</Link>
					</li>
				)}
				{back1 >= minimumPage && (
					<li className={neighbourClassName}>
						<Link
							aria-label={
								dates ? undefined : t("pagination.go-to-page", { ns: "general", page: back1 })
							}
							className={PAGE_LINK_CLASS_NAME}
							preventScrollReset={preventScrollReset}
							to={createPageURL(back1)}
						>
							{dates ? dates.label(back1) : back1}
						</Link>
					</li>
				)}
				<li>
					{dates ? (
						<span
							aria-current="page"
							className={clsx(
								CURRENT_PAGE_CLASS_NAME,
								"inline-flex items-center justify-center px-2",
							)}
						>
							{dates.label(currentPage)}
						</span>
					) : (
						<Form
							method="get"
							preventScrollReset={preventScrollReset}
							onSubmit={(event) => {
								const pageInput = event.currentTarget.elements.namedItem(
									"page",
								) as HTMLInputElement;
								const pageValue = Number.parseInt(pageInput.value, 10);

								if (!Number.isInteger(pageValue)) {
									event.preventDefault();
									pageInput.value = currentPage.toString();
									return;
								}

								pageInput.value = Math.max(
									minimumPage,
									Math.min(maximumPage, pageValue),
								).toString();
							}}
						>
							{hiddenSearchParameters.map(({ key, name, value }) => (
								<input key={key} name={name} type="hidden" value={value} />
							))}
							<input
								aria-current="page"
								aria-label={t("pagination.current-page-input", {
									maximum: maximumPage,
									minimum: minimumPage,
									ns: "general",
								})}
								className={clsx(
									CURRENT_PAGE_CLASS_NAME,
									"button-focus w-(--pagination-current-width) px-2 text-center sm:w-(--pagination-current-width-sm)",
								)}
								defaultValue={currentPage}
								inputMode="numeric"
								key={currentPage}
								maxLength={maximumInputLength}
								name="page"
								onBlur={(event) => {
									const pageInput = event.currentTarget;

									if (pageInput.validity.valid && pageInput.value !== pageInput.defaultValue) {
										pageInput.form?.requestSubmit();
									} else {
										pageInput.value = pageInput.defaultValue;
									}
								}}
								pattern={
									minimumPage < 0
										? `-?\\d{1,${maximumDigitLength}}`
										: `\\d{1,${maximumDigitLength}}`
								}
								type="text"
								{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
							/>
						</Form>
					)}
				</li>
				{next1 <= maximumPage && (
					<li className={neighbourClassName}>
						<Link
							aria-label={
								dates ? undefined : t("pagination.go-to-page", { ns: "general", page: next1 })
							}
							className={PAGE_LINK_CLASS_NAME}
							preventScrollReset={preventScrollReset}
							to={createPageURL(next1)}
						>
							{dates ? dates.label(next1) : next1}
						</Link>
					</li>
				)}
				{!dates && next2 <= maximumPage && (
					<li className={neighbourClassName}>
						<Link
							aria-label={t("pagination.go-to-page", { ns: "general", page: next2 })}
							className={PAGE_LINK_CLASS_NAME}
							preventScrollReset={preventScrollReset}
							to={createPageURL(next2)}
						>
							{next2}
						</Link>
					</li>
				)}
				<li>
					<PaginationControl
						aria-label={t(dates ? "pagination.go-to-next-day" : "pagination.go-to-next-page", {
							ns: "general",
						})}
						disabled={nextDisabled}
						preventScrollReset={preventScrollReset}
						to={createPageURL(next1)}
					>
						<ChevronRightIcon aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
					</PaginationControl>
				</li>
				<li>
					<PaginationControl
						aria-label={t(dates ? "pagination.go-to-latest-date" : "pagination.go-to-last-page", {
							ns: "general",
						})}
						disabled={nextDisabled}
						preventScrollReset={preventScrollReset}
						to={createPageURL(maximumPage)}
					>
						<span className="hidden md:block">
							{t(dates ? "pagination.latest" : "pagination.end", { ns: "general" })}
						</span>
						<ChevronsRightIcon aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
					</PaginationControl>
				</li>
			</ul>
		</nav>
	);
}
