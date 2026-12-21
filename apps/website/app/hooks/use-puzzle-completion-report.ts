import { useEffect, useRef } from "react";
import type { FetcherSubmitFunction } from "react-router";

interface PuzzleCompletionReportFetcher {
	data: { retryAfter: number | null } | undefined;
	submit: FetcherSubmitFunction;
}

export function usePuzzleCompletionReport(
	{ data, submit }: PuzzleCompletionReportFetcher,
	report: boolean,
) {
	const reported = useRef(false);
	const retryAfter = data?.retryAfter ?? null;

	useEffect(() => {
		if (!report || reported.current) {
			return;
		}

		reported.current = true;
		void submit(null, { method: "post" });
	}, [report, submit]);

	useEffect(() => {
		if (!report || retryAfter === null) {
			return;
		}

		const timeout = setTimeout(() => void submit(null, { method: "post" }), retryAfter);

		return () => clearTimeout(timeout);
	}, [report, retryAfter, submit]);
}
