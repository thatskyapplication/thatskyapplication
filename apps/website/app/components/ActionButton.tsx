import { clsx } from "clsx";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { Link } from "react-router";

const ACTION_BUTTON_CLASS_NAME =
	"button-focus inline-flex min-w-0 cursor-pointer items-center justify-center gap-2 rounded-lg border font-medium shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-70 aria-disabled:cursor-wait" as const;

const ACTION_BUTTON_SIZE_CLASS_NAMES = {
	icon: "size-8",
	large: "px-5 py-2.5 text-base",
	medium: "px-4 py-2 text-sm",
	small: "px-3 py-1.5 text-sm",
} as const;

const ACTION_BUTTON_VARIANT_CLASS_NAMES = {
	danger:
		"border-red-700 bg-red-600 text-white hover:bg-red-700 disabled:bg-red-600 aria-disabled:bg-red-600 dark:border-red-300/75",
	neutral:
		"border-slate-500/90 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-400/75 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800",
	primary:
		"candlelight-button bg-linear-to-b from-white/30 to-transparent shadow-amber-900/10 dark:shadow-amber-200/20",
	secondary:
		"border-sky-900/65 bg-sky-50 text-sky-950 hover:bg-sky-100 disabled:bg-sky-50 dark:border-sky-200/35 dark:bg-slate-700 dark:text-sky-50 dark:hover:bg-slate-600 dark:disabled:bg-slate-700",
	success: "border-green-700 bg-green-700 text-white hover:bg-green-800 dark:border-green-300/75",
} as const;

type ActionButtonVariant = keyof typeof ACTION_BUTTON_VARIANT_CLASS_NAMES;

type ActionButtonSize = keyof typeof ACTION_BUTTON_SIZE_CLASS_NAMES;

interface ActionButtonSharedProps {
	className?: string;
	size?: ActionButtonSize;
	variant: ActionButtonVariant;
}

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ActionButtonSharedProps;

type ActionLinkProps = ComponentProps<typeof Link> & ActionButtonSharedProps;

type ActionAnchorProps = ComponentProps<"a"> & ActionButtonSharedProps;

function actionButtonClassName(
	variant: ActionButtonVariant,
	size: ActionButtonSize,
	className?: string,
) {
	return clsx(
		ACTION_BUTTON_CLASS_NAME,
		ACTION_BUTTON_SIZE_CLASS_NAMES[size],
		ACTION_BUTTON_VARIANT_CLASS_NAMES[variant],
		className,
	);
}

export function ActionButton({ className, size = "medium", variant, ...props }: ActionButtonProps) {
	return (
		<button className={actionButtonClassName(variant, size, className)} type="button" {...props} />
	);
}

export function ActionAnchor({
	children,
	className,
	size = "medium",
	variant,
	...props
}: ActionAnchorProps) {
	return (
		<a className={actionButtonClassName(variant, size, className)} {...props}>
			{children}
		</a>
	);
}

export function ActionLink({ className, size = "medium", variant, ...props }: ActionLinkProps) {
	return <Link className={actionButtonClassName(variant, size, className)} {...props} />;
}
