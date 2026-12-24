import { AlertDialog } from "@base-ui/react/alert-dialog";
import { clsx } from "clsx";
import { useFetcher } from "react-router";
import { ActionButton } from "~/components/ActionButton.js";
import { TrashIcon } from "~/components/InterfaceIcons.js";
import type { action } from "~/routes/admin.surveys_.$surveyId.js";
import {
	DIALOGUE_BACKDROP_CLASS,
	DIALOGUE_POPUP_CLASS,
	DIALOGUE_TITLE_CLASS,
	FIELD_ERROR_CLASS,
} from "~/utility/styles.js";

export function SurveyDeleteButton({ disabled, title }: { disabled: boolean; title: string }) {
	const fetcher = useFetcher<typeof action>();
	const isDeleting = fetcher.state !== "idle";
	const result = fetcher.data?.intent === "delete" ? fetcher.data : null;
	const error = result?.ok === false ? result.error : null;

	return (
		<AlertDialog.Root>
			<AlertDialog.Trigger disabled={disabled} render={<ActionButton variant="danger" />}>
				<TrashIcon className="h-4 w-4" />
				<span>Delete</span>
			</AlertDialog.Trigger>
			<AlertDialog.Portal>
				<AlertDialog.Backdrop className={DIALOGUE_BACKDROP_CLASS} />
				<AlertDialog.Popup
					className={clsx(DIALOGUE_POPUP_CLASS, "w-[min(28rem,calc(100vw-2rem))] gap-3 p-5")}
				>
					<AlertDialog.Title className={DIALOGUE_TITLE_CLASS}>Delete "{title}"?</AlertDialog.Title>
					<AlertDialog.Description className="text-sm text-gray-600 dark:text-gray-400">
						Its pages and questions go with it.
					</AlertDialog.Description>
					{error && <p className={FIELD_ERROR_CLASS}>{error}</p>}
					<div className="mt-1 flex justify-end gap-2">
						<AlertDialog.Close render={<ActionButton variant="secondary" />}>
							Cancel
						</AlertDialog.Close>
						<fetcher.Form method="post">
							<input name="intent" type="hidden" value="delete" />
							<ActionButton
								aria-disabled={isDeleting}
								onClick={(event) => {
									if (isDeleting) {
										event.preventDefault();
									}
								}}
								type="submit"
								variant="danger"
							>
								{isDeleting ? "Deleting..." : "Delete"}
							</ActionButton>
						</fetcher.Form>
					</div>
				</AlertDialog.Popup>
			</AlertDialog.Portal>
		</AlertDialog.Root>
	);
}
