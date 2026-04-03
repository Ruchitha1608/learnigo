import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface RemoveBookmarkDialogProps {
  isOpen: boolean;
  bookmarkTitle: string;
  isRemoving: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onOpenChange: (open: boolean) => void;
}

export const RemoveBookmarkDialog: React.FC<RemoveBookmarkDialogProps> = ({
  isOpen,
  bookmarkTitle,
  isRemoving,
  onConfirm,
  onCancel,
  onOpenChange,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Remove Bookmark</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove &quot;{bookmarkTitle}&quot; from your bookmarks? 
            You can always bookmark it again later.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isRemoving}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isRemoving}
          >
            {isRemoving ? "Removing..." : "Remove Bookmark"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};