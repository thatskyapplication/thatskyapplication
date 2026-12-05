import { useEffect, useRef } from "react";
import { isRouteErrorResponse, useRevalidator } from "react-router";

const MINIMUM_RECOVERY_INTERVAL = 2_000 as const;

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
	const lastRecoveryAttempt = useRef(0);

	useEffect(() => {
		if (!isTransientFailure(error)) {
			return;
		}

		const timeout = setTimeout(
			() => {
				lastRecoveryAttempt.current = Date.now();
				void revalidate();
			},
			Math.max(0, lastRecoveryAttempt.current + MINIMUM_RECOVERY_INTERVAL - Date.now()),
		);

		return () => clearTimeout(timeout);
	}, [error, revalidate]);
}
