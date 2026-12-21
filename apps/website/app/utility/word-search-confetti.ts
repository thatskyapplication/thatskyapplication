import { confetti } from "@tsparticles/confetti";

const WORD_SEARCH_CONFETTI_REFERENCE_HEIGHT = 800 as const;
const WORD_SEARCH_CONFETTI_DURATION_MILLISECONDS = 5000 as const;

const WORD_SEARCH_CONFETTI_COLOURS = {
	dark: ["#ffe4ec", "#7a7aff", "#ffe4ec", "#7a7aff", "#6bb8ff"],
	light: ["#f59bbb", "#5c5cff", "#f59bbb", "#5c5cff", "#3d9cf5"],
} as const satisfies Readonly<Record<"dark" | "light", readonly string[]>>;

const WORD_SEARCH_CONFETTI_LAYERS = [
	{ count: 100, scalar: 0.8 },
	{ count: 100, scalar: 1.1 },
	{ count: 50, scalar: 1.4 },
] as const;

export async function throwWordSearchConfetti() {
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		return;
	}

	const scale = window.innerHeight / WORD_SEARCH_CONFETTI_REFERENCE_HEIGHT;

	const colours = [
		...WORD_SEARCH_CONFETTI_COLOURS[
			window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
		],
	];

	const [container] = await Promise.all(
		WORD_SEARCH_CONFETTI_LAYERS.map(({ count, scalar }) =>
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

	setTimeout(() => container?.destroy(), WORD_SEARCH_CONFETTI_DURATION_MILLISECONDS);
}
