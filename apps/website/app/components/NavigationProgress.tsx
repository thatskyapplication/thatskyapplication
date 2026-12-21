import { useEffect, useState } from "react";
import { useNavigation } from "react-router";
import { NavigationProgressBar } from "~/components/NavigationProgressBar";

const NAVIGATION_PROGRESS_DELAY = 200 as const;

export function NavigationProgress() {
	const navigating = useNavigation().state !== "idle";
	const [animating, setAnimating] = useState(false);
	const [runKey, setRunKey] = useState(0);

	if (animating && !navigating) {
		setAnimating(false);
	}

	useEffect(() => {
		if (!navigating) {
			return;
		}

		const timeout = setTimeout(() => {
			setAnimating(true);
			setRunKey((key) => key + 1);
		}, NAVIGATION_PROGRESS_DELAY);

		return () => clearTimeout(timeout);
	}, [navigating]);

	return <NavigationProgressBar isAnimating={animating} key={runKey} />;
}
