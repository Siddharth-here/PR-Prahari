"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  deleteWorkspaceData,
  purgePineconeVectors,
} from "../actions/settings";

type ConfirmAction = "purge" | "delete";

function TypedConfirmDialog({
  action,
  title,
  description,
  confirmWord,
  confirmLabel,
  triggerLabel,
}: {
  action: ConfirmAction;
  title: string;
  description: string;
  confirmWord: string;
  confirmLabel: string;
  triggerLabel: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setLoading(true);

    try {
      const result =
        action === "purge"
          ? await purgePineconeVectors(value)
          : await deleteWorkspaceData(value);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(
        action === "purge"
          ? "Pinecone repository vectors purged"
          : "Workspace data deleted"
      );
      setOpen(false);
      setValue("");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not complete that action.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setValue("");
        }
      }}
    >
      <AlertDialogTrigger asChild>
        <Button variant="destructive">{triggerLabel}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid gap-2">
          <Label htmlFor={`${action}-confirm`}>
            Type {confirmWord} to confirm
          </Label>
          <Input
            id={`${action}-confirm`}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoComplete="off"
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={loading || value !== confirmWord}
          >
            {loading ? "Working…" : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function DangerZoneCard() {
  return (
    <Card className="border-destructive/40 ring-destructive/20">
      <CardHeader>
        <CardTitle>Danger Zone</CardTitle>
        <CardDescription>
          These actions remove indexed vectors or workspace review history. They
          cannot be undone.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 sm:flex-row">
        <TypedConfirmDialog
          action="purge"
          title="Purge Pinecone vectors?"
          description="This deletes repository and pull request vectors from Pinecone and marks synced repositories as pending."
          confirmWord="PURGE"
          confirmLabel="Purge vectors"
          triggerLabel="Purge Pinecone vectors"
        />
        <TypedConfirmDialog
          action="delete"
          title="Delete workspace data?"
          description="This purges Pinecone vectors and deletes stored pull request reviews and repository sync records for this workspace."
          confirmWord="DELETE"
          confirmLabel="Delete workspace data"
          triggerLabel="Delete workspace data"
        />
      </CardContent>
    </Card>
  );
}
