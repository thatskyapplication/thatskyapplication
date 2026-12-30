import { clsx } from "clsx";
import { useLocation } from "react-router";
import { NotificationsBanner } from "~/components/NotificationsBanner.js";
import { SiteFooter, SiteTopBar } from "~/components/SiteNavigation";
import { EXCLUDE_TOP_BAR_AND_FOOTER } from "~/utility/constants";
import type { DiscordUser } from "~/utility/types";

interface ConditionalLayoutProps {
	children: React.ReactNode;
	forceShowTopBar?: boolean;
	forceShowFooter?: boolean;
	user: DiscordUser | null;
	userDisplayName: string | null;
	userIconURL: string | null;
}

export default function ConditionalLayout({
	children,
	forceShowTopBar,
	forceShowFooter,
	user,
	userDisplayName,
	userIconURL,
}: ConditionalLayoutProps) {
	const location = useLocation();

	const shouldShowNavigation =
		forceShowTopBar ??
		!EXCLUDE_TOP_BAR_AND_FOOTER.includes(
			location.pathname as (typeof EXCLUDE_TOP_BAR_AND_FOOTER)[number],
		);

	const shouldShowFooter =
		forceShowFooter ??
		!EXCLUDE_TOP_BAR_AND_FOOTER.includes(
			location.pathname as (typeof EXCLUDE_TOP_BAR_AND_FOOTER)[number],
		);

	return (
		<div
			className={clsx(
				"flex flex-col",
				shouldShowNavigation || shouldShowFooter ? "min-h-screen" : "min-h-svh",
			)}
		>
			<NotificationsBanner />
			{shouldShowNavigation && (
				<SiteTopBar user={user} userDisplayName={userDisplayName} userIconURL={userIconURL} />
			)}
			<main className="flex flex-1 flex-col">{children}</main>
			{shouldShowFooter && <SiteFooter />}
		</div>
	);
}
