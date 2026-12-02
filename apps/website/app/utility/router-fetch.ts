import type { unstable_RouterFetch } from "react-router/dom";

const REVALIDATION_RETRY_DELAYS = [2_000, 5_000, 10_000] as const;

async function waitToRetry(delay: number, signal: AbortSignal) {
	do {
		await new Promise((resolve) => {
			setTimeout(resolve, delay);
		});

		signal.throwIfAborted();
	} while (document.visibilityState !== "visible");
}

export const routerFetch: unstable_RouterFetch = async (request, { type }) => {
	if (type === "revalidation") {
		for (const delay of REVALIDATION_RETRY_DELAYS) {
			try {
				const response = await fetch(request);

				if (response.status <= 500) {
					return response;
				}
			} catch {
				request.signal.throwIfAborted();
			}

			await waitToRetry(delay, request.signal);
		}
	}

	return fetch(request);
};
