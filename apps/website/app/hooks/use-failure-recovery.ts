import { useEffect } from "react";
import { isRouteErrorResponse, useRevalidator } from "react-router";

const NETWORK_FAILURE_MESSAGES = new Set([
	"Failed to fetch",
	"Load failed",
	"NetworkError when attempting to fetch resource.",
]);

function isTransientFailure(error: unknown) {
	return isRouteErrorResponse(error)
		? error.status > 500
		: error instanceof TypeError && NETWORK_FAILURE_MESSAGES.has(error.message);
}

export function useFailureRecovery(error: unknown) {
	const { revalidate } = useRevalidator();

	useEffect(() => {
		if (isTransientFailure(error)) {
			void revalidate();
		}
	}, [error, revalidate]);
}
