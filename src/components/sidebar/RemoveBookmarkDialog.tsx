import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface RemoveBookmarkDialogProps {
  isOpen: boolean;
  sessionTitle: string;
  isRemoving: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onOpenChange: (open: boolean) => void;
}

export const RemoveBookmarkDialog: React.FC<RemoveBookmarkDialogProps> = ({
  isOpen,
  sessionTitle,
  isRemoving,
  onConfirm,
  onCancel,
  onOpenChange,
}) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove Bookmark</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to remove &ldquo;{sessionTitle || 'Untitled Session'}&rdquo; from your bookmarks?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel 
            onClick={onCancel}
            disabled={isRemoving}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={isRemoving}
          >
            {isRemoving ? "Removing..." : "Remove Bookmark"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};