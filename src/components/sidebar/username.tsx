"use client";

import { useState, useEffect } from "react";
import { Loader2, User } from "lucide-react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import useUpdateUser from "@/hooks/tanstack/user/useUpdateUser";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { useQueryClient } from "@tanstack/react-query";

interface EditUserDialogProps {
  currentUsername?: string;
  currentEmail?: string;
  trigger?: React.ReactNode;
}

export const EditUserDialog: React.FC<EditUserDialogProps> = ({
  currentUsername,
  currentEmail,
  trigger,
}) => {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (currentUsername) setUsername(currentUsername);
    if (currentEmail) setEmail(currentEmail);
  }, [currentUsername, currentEmail]);

  const { mutate: editUser, isPending } = useUpdateUser();
  const handleUpdate = () => {
    // Build update object with only changed fields
    const updates: { name?: string; email?: string } = {};
    if (username && username !== currentUsername) {
      updates.name = username;
    }
    if (email && email !== currentEmail) {
      updates.email = email;
    }

    // Check if there are any changes
    if (Object.keys(updates).length === 0) {
      toast.info("No changes to update");
      return;
    }

    editUser(
      updates,
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: ["user"] });
          toast.success("User details updated successfully!");
          setOpen(false);
        },
        onError: (error: Error) => {
          toast.error("Failed to update user details.");
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm" variant="outline">
            <User className="mr-1 h-3 w-3" />
            Edit User
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogTitle className="sr-only">Edit User Details</DialogTitle>
        <div className="flex flex-col gap-y-4">
          <div className="flex flex-col gap-y-2">
            <Label className="block text-sm font-medium">Username</Label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter new username"
            />
          </div>

          <div className="flex flex-col gap-y-2">
            <Label className="block text-sm font-medium">Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>

          <Button
            onClick={handleUpdate}
            disabled={isPending}
            className="w-full text-secondary-foreground"
          >
            {isPending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
