import { SparkleIcon } from "~/components/InterfaceIcons.js";
import type { SkyIcon } from "~/utility/create-sky-icon.js";

export function SkyProfileConstellation({ icon: Icon }: { icon: SkyIcon }) {
	return (
		<svg
			aria-hidden="true"
			className="mx-auto h-24 w-52 max-w-full text-candlelight-700 dark:text-candlelight-200"
			viewBox="0 0 208 96"
		>
			<path
				d="M10 56 37 26 66 44M142 52 171 70 198 40"
				fill="none"
				opacity=".7"
				stroke="currentColor"
				strokeDasharray="2 4"
				strokeLinecap="round"
				strokeWidth="1.5"
			/>
			<SparkleIcon height={12} width={12} x={4} y={50} />
			<SparkleIcon height={18} width={18} x={28} y={17} />
			<SparkleIcon height={8} width={8} x={43} y={63} />
			<SparkleIcon height={8} width={8} x={157} y={25} />
			<SparkleIcon height={18} width={18} x={162} y={61} />
			<SparkleIcon height={12} width={12} x={192} y={34} />
			<circle cx={104} cy={48} fill="none" opacity=".35" r={44} stroke="currentColor" />
			<circle
				className="fill-amber-50 dark:fill-slate-900"
				cx={104}
				cy={48}
				r={38}
				stroke="currentColor"
				strokeWidth="2"
			/>
			<Icon
				className="text-amber-900 dark:text-candlelight-200"
				height={44}
				width={44}
				x={82}
				y={26}
			/>
		</svg>
	);
}
