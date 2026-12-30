import { useNProgress } from "@tanem/react-nprogress";
import { clsx } from "clsx";

export function NavigationProgressBar({ isAnimating }: { isAnimating: boolean }) {
	const { animationDuration, isFinished, progress } = useNProgress({ isAnimating });

	return (
		<div
			aria-hidden="true"
			className={clsx(
				"pointer-events-none fixed inset-x-0 top-0 z-100 h-0.75 origin-left rounded-r-full bg-linear-to-r from-candlelight-700 via-candlelight-700 via-75% to-amber-400 shadow-[0_0_8px] shadow-amber-500/50 transition-[transform,opacity] ease-linear motion-reduce:transition-none dark:from-amber-500 dark:via-candlelight-300 dark:to-amber-50 dark:shadow-candlelight-300/70",
				isFinished && "opacity-0",
			)}
			style={{ transform: `scaleX(${progress})`, transitionDuration: `${animationDuration}ms` }}
		/>
	);
}
