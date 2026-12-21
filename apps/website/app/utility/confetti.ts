import { confetti } from "@tsparticles/confetti";

const CONFETTI_REFERENCE_HEIGHT = 800 as const;
const CONFETTI_DURATION_MILLISECONDS = 5000 as const;

const CONFETTI_COLOURS = {
	dark: ["#ffe4ec", "#7a7aff", "#ffe4ec", "#7a7aff", "#6bb8ff"],
	light: ["#f59bbb", "#5c5cff", "#f59bbb", "#5c5cff", "#3d9cf5"],
} as const satisfies Readonly<Record<"dark" | "light", readonly string[]>>;

const CONFETTI_LAYERS = [
	{ count: 100, scalar: 0.8 },
	{ count: 100, scalar: 1.1 },
	{ count: 50, scalar: 1.4 },
] as const;

let confettiDestroyTimeout: ReturnType<typeof setTimeout> | undefined;

export async function throwConfetti() {
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		return;
	}

	const scale = window.innerHeight / CONFETTI_REFERENCE_HEIGHT;

	const colours = [
		...CONFETTI_COLOURS[
			window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
		],
	];

	const [container] = await Promise.all(
		CONFETTI_LAYERS.map(({ count, scalar }) =>
			confetti({
				angle: 90,
				colors: colours,
				count,
				decay: 0.93,
				drift: 4 * scale,
				gravity: 0.4 * scale,
				scalar,
				shapes: ["circle"],
				spread: 100,
				startVelocity: 18 * scale,
				ticks: 600,
			}),
		),
	);

	clearTimeout(confettiDestroyTimeout);
	confettiDestroyTimeout = setTimeout(() => container?.destroy(), CONFETTI_DURATION_MILLISECONDS);
}
