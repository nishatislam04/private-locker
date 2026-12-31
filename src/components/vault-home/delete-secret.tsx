import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Setter } from "solid-js";

export function DeleteSecret(props: {
  title?: string;
  deleteTargetDrawerOpen: boolean;
  setDeleteTargetDrawerOpen: Setter<boolean>;
}) {
  return (
    <AlertDialog
      open={props.deleteTargetDrawerOpen}
      onOpenChange={props.setDeleteTargetDrawerOpen}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete {props.title ? `“${props.title}”` : "this secret"}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This can't be undone. The secret will be permanently removed from
            your vault.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive" // if Action supports variant
            onClick={() => {
              /* confirm delete */
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
