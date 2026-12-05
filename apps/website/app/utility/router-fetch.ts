import { NavigationType } from "react-router";
import type { unstable_RouterFetch } from "react-router/dom";
import { RELEASE_HEADER } from "~/utility/constants.js";

const PAGE_RELEASE = import.meta.env.VITE_SENTRY_RELEASE;
const RELEASE_RELOAD_KEY = "release-reload" as const;
const REVALIDATION_RETRY_DELAYS = [2_000, 5_000, 10_000] as const;
let loadingNewRelease = false;
let submittingNavigation = false;

async function waitToRetry(delay: number, signal: AbortSignal) {
	do {
		await new Promise((resolve) => {
			setTimeout(resolve, delay);
		});

		signal.throwIfAborted();
	} while (document.visibilityState !== "visible");
}

async function fetchWithRetries(request: Request) {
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

	return fetch(request);
}

function documentURL(request: Request) {
	const url = new URL(request.url);

	url.pathname = url.pathname.endsWith("/_.data")
		? url.pathname.slice(0, -"_.data".length)
		: url.pathname.slice(0, -".data".length);

	url.searchParams.delete("_routes");
	return url;
}

function startLoadingNewRelease(serverRelease: string) {
	try {
		if (sessionStorage.getItem(RELEASE_RELOAD_KEY) === serverRelease) {
			return false;
		}

		sessionStorage.setItem(RELEASE_RELOAD_KEY, serverRelease);
	} catch {
		return false;
	}

	loadingNewRelease = true;

	window.addEventListener("pageshow", (event) => {
		if (event.persisted) {
			location.reload();
		}
	});

	return true;
}

export function clearCompletedReleaseReload() {
	try {
		if (sessionStorage.getItem(RELEASE_RELOAD_KEY) === PAGE_RELEASE) {
			sessionStorage.removeItem(RELEASE_RELOAD_KEY);
		}
	} catch {
		return;
	}
}

function loadDocument(request: Request, navigationType: NavigationType | null) {
	if (navigationType === NavigationType.Push) {
		location.assign(documentURL(request));
	} else if (navigationType === NavigationType.Replace) {
		location.replace(documentURL(request));
	} else {
		location.reload();
	}
}

export const routerFetch: unstable_RouterFetch = async (request, context) => {
	if (context.type === "navigation" && request.method !== "GET") {
		submittingNavigation = true;
		return fetch(request);
	}

	const response =
		context.type === "revalidation" ? await fetchWithRetries(request) : await fetch(request);

	const serverRelease = response.headers.get(RELEASE_HEADER);
	const completesSubmission = context.type === "navigation" && submittingNavigation;

	if (context.type === "navigation") {
		submittingNavigation = false;
	}

	if (
		(context.type !== "navigation" && context.type !== "revalidation") ||
		completesSubmission ||
		!PAGE_RELEASE ||
		!serverRelease ||
		serverRelease === PAGE_RELEASE
	) {
		return response;
	}

	if (!loadingNewRelease) {
		if (!startLoadingNewRelease(serverRelease)) {
			return response;
		}

		loadDocument(request, context.type === "navigation" ? context.navigationType : null);
	}

	return new Promise<Response>(() => {});
};
