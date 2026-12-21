import { useNProgress } from "@tanem/react-nprogress";
import { clsx } from "clsx";

export function NavigationProgressBar({ isAnimating }: { isAnimating: boolean }) {
	const { animationDuration, isFinished, progress } = useNProgress({ isAnimating });

	return (
		<div
			aria-hidden="true"
			className={clsx(
				"pointer-events-none fixed inset-x-0 top-0 z-100 h-0.75 origin-left bg-blue-600 transition-[transform,opacity] ease-linear dark:bg-blue-400",
				isFinished && "opacity-0",
			)}
			style={{ transform: `scaleX(${progress})`, transitionDuration: `${animationDuration}ms` }}
		/>
	);
}
