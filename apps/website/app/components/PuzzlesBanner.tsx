import { useLayoutEffect, useState } from "react";
import { Link, useLocation, useRouteLoaderData } from "react-router";
import { CloseIcon } from "~/components/InterfaceIcons.js";
import { CrosswordsIcon, PuzzlesIcon, WordSearchesIcon } from "~/components/SkyIcons.js";
import type { loader as rootLoader } from "~/root.js";
import { PUBLIC_PATHS } from "~/utility/constants.js";

const PUZZLES_BANNER_STORAGE_KEY = "puzzles-0-dismissed" as const;

const PUZZLE_LINK_CLASS =
	"inline-flex items-center justify-center gap-2 rounded-lg border border-sky-100/25 bg-white/10 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300" as const;

export function PuzzlesBanner() {
	const banner = useRouteLoaderData<typeof rootLoader>("root")?.puzzlesBanner;
	const { pathname } = useLocation();
	const [visible, setVisible] = useState(false);
	const endsAt = banner?.endsAt;

	useLayoutEffect(() => {
		if (!endsAt) {
			return;
		}

		const syncVisibility = () => {
			let dismissed = false;

			try {
				dismissed = localStorage.getItem(PUZZLES_BANNER_STORAGE_KEY) === "true";
			} catch {}

			setVisible(!dismissed && Date.now() < endsAt);
		};

		syncVisibility();
		const timeout = window.setTimeout(() => setVisible(false), endsAt - Date.now());
		window.addEventListener("storage", syncVisibility);
		window.addEventListener("pageshow", syncVisibility);

		return () => {
			window.clearTimeout(timeout);
			window.removeEventListener("storage", syncVisibility);
			window.removeEventListener("pageshow", syncVisibility);
		};
	}, [endsAt]);

	if (
		!banner ||
		!visible ||
		!(PUBLIC_PATHS as readonly string[]).includes(pathname) ||
		pathname.startsWith("/puzzles") ||
		pathname.endsWith("/terms-privacy")
	) {
		return null;
	}

	const dismiss = () => {
		setVisible(false);

		try {
			localStorage.setItem(PUZZLES_BANNER_STORAGE_KEY, "true");
		} catch {}
	};

	return (
		<aside
			aria-label="New Sky puzzles"
			className="relative shrink-0 border-b border-indigo-300/20 bg-[#1c284d] text-white"
		>
			<div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-2 px-3 py-3 sm:flex-row sm:gap-5 sm:px-14">
				<div className="flex items-center gap-3 pe-9 sm:pe-0">
					<PuzzlesIcon className="size-8 shrink-0 text-amber-100" />
					<div>
						<p className="text-sm font-semibold">Try our new Sky puzzles</p>
						<p className="text-xs text-indigo-100 md:text-sm">Puzzles for Sky in 2026!</p>
					</div>
				</div>
				<div className="flex flex-wrap justify-center gap-2 sm:shrink-0">
					<Link className={PUZZLE_LINK_CLASS} onClick={dismiss} to={banner.crossword}>
						<CrosswordsIcon className="size-4 text-sky-200" />
						Crossword
					</Link>
					<Link className={PUZZLE_LINK_CLASS} onClick={dismiss} to={banner.wordSearch}>
						<WordSearchesIcon className="size-4 text-sky-200" />
						Word search
					</Link>
				</div>
			</div>
			<button
				aria-label="Dismiss puzzle banner"
				className="absolute end-2 top-2 inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-indigo-100 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-yellow-300 sm:end-4 sm:top-1/2 sm:-translate-y-1/2"
				onClick={dismiss}
				type="button"
			>
				<CloseIcon className="size-4" />
			</button>
		</aside>
	);
}
