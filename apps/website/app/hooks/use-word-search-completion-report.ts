import { useEffect, useRef } from "react";
import { useFetcher } from "react-router";
import type { clientAction } from "~/routes/word-search.js";

const WORD_SEARCH_COMPLETION_SUBMIT_OPTIONS = { action: "/word-search", method: "post" } as const;

export function useWordSearchCompletionReport(report: boolean) {
	const { data, submit } = useFetcher<typeof clientAction>();
	const reported = useRef(false);
	const retryAfter = data?.retryAfter ?? null;

	useEffect(() => {
		if (!report || reported.current) {
			return;
		}

		reported.current = true;
		void submit(null, WORD_SEARCH_COMPLETION_SUBMIT_OPTIONS);
	}, [report, submit]);

	useEffect(() => {
		if (!report || retryAfter === null) {
			return;
		}

		const timeout = setTimeout(
			() => void submit(null, WORD_SEARCH_COMPLETION_SUBMIT_OPTIONS),
			retryAfter,
		);

		return () => clearTimeout(timeout);
	}, [report, retryAfter, submit]);
}
