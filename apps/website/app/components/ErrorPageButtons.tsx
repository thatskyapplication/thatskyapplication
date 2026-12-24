import { SiDiscord } from "@icons-pack/react-simple-icons";
import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { ActionAnchor, ActionLink } from "~/components/ActionButton";
import { INVITE_SUPPORT_SERVER_URL } from "~/utility/constants";
import { HomeIcon } from "./InterfaceIcons.js";

export function ErrorPageButtons({ className }: { className: string }) {
	const { t } = useTranslation();

	return (
		<div className={clsx(className, "flex flex-wrap items-center justify-center gap-3")}>
			<ActionLink size="large" to="/" variant="primary">
				<HomeIcon className="h-5 w-5" />
				{t("home", { ns: "general" })}
			</ActionLink>
			<ActionAnchor
				href={INVITE_SUPPORT_SERVER_URL}
				rel="noopener noreferrer"
				size="large"
				target="_blank"
				variant="neutral"
			>
				<SiDiscord className="h-5 w-5" />
				{t("support-server", { ns: "general" })}
			</ActionAnchor>
		</div>
	);
}
