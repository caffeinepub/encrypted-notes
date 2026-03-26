import {
  AlertDialog,
  AlertDialogAction,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Bold,
  Italic,
  List,
  Shield,
  Tag,
  Trash2,
  Underline,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import type { DecryptedNote } from "../hooks/useQueries";
import { useDeleteNote, useUpdateNote } from "../hooks/useQueries";

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp / 1_000_000n);
  return new Date(ms).toLocaleString();
}

interface NoteEditorProps {
  note: DecryptedNote | null;
  onDeleted: () => void;
  onClose: () => void;
}

function NoteEditorInner({
  note,
  onDeleted,
}: { note: DecryptedNote; onDeleted: () => void }) {
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [isSaving, setIsSaving] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const save = useCallback(
    async (newTitle: string, newBody: string) => {
      setIsSaving(true);
      try {
        await updateNote.mutateAsync({
          noteId: note.noteId,
          title: newTitle,
          body: newBody,
        });
      } catch {
        toast.error("Failed to save note");
      } finally {
        setIsSaving(false);
      }
    },
    [note.noteId, updateNote],
  );

  const scheduleAutoSave = useCallback(
    (newTitle: string, newBody: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        save(newTitle, newBody);
      }, 1000);
    },
    [save],
  );

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    scheduleAutoSave(val, body);
  };

  const handleBodyChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setBody(val);
    scheduleAutoSave(title, val);
  };

  const handleDelete = async () => {
    try {
      await deleteNote.mutateAsync(note.noteId);
      toast.success("Note deleted");
      onDeleted();
    } catch {
      toast.error("Failed to delete note");
    }
  };

  const handleBlurSave = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    save(title, body);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <DialogHeader className="px-6 pt-5 pb-3 border-b border-border shrink-0">
        <div className="flex items-start justify-between gap-4 pr-8">
          <div className="flex-1 min-w-0">
            <input
              data-ocid="notes.input"
              type="text"
              value={title}
              onChange={handleTitleChange}
              onBlur={handleBlurSave}
              placeholder="Note title..."
              className="w-full text-xl font-bold text-foreground bg-transparent border-0 outline-none focus:ring-0 placeholder:text-muted-foreground/50"
            />
            <DialogTitle className="sr-only">
              {title || "Untitled Note"}
            </DialogTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Last edited: {formatDate(note.updatedAt)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isSaving && (
              <span
                data-ocid="notes.loading_state"
                className="text-xs"
                style={{ color: "oklch(var(--teal))" }}
              >
                Saving...
              </span>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  data-ocid="notes.delete_button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent data-ocid="notes.dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this note?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. The note will be permanently
                    deleted.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-ocid="notes.cancel_button">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    data-ocid="notes.confirm_button"
                    onClick={handleDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </DialogHeader>

      {/* Formatting toolbar */}
      <div className="flex items-center gap-1 px-6 py-2 border-b border-border bg-secondary/40 shrink-0">
        {[
          { icon: Bold, label: "Bold" },
          { icon: Italic, label: "Italic" },
          { icon: Underline, label: "Underline" },
          { icon: List, label: "List" },
        ].map(({ icon: Icon, label }) => (
          <button
            type="button"
            key={label}
            title={label}
            className="w-7 h-7 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        ))}
        <div
          className="ml-auto flex items-center gap-1.5 text-xs"
          style={{ color: "oklch(var(--green-ribbon))" }}
        >
          <Shield className="w-3.5 h-3.5" />
          <span className="font-medium">End-to-End Encrypted</span>
        </div>
      </div>

      {/* Editor */}
      <Textarea
        data-ocid="notes.textarea"
        value={body}
        onChange={handleBodyChange}
        onBlur={handleBlurSave}
        placeholder="Start writing your note here..."
        className="flex-1 resize-none border-0 rounded-none px-6 py-4 text-sm text-foreground focus-visible:ring-0 bg-transparent placeholder:text-muted-foreground/50 leading-relaxed min-h-0"
      />

      {/* Tags area */}
      <div className="px-6 py-3 border-t border-border flex items-center gap-2 shrink-0">
        <Tag className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
        <input
          type="text"
          placeholder="Add tags..."
          className="flex-1 text-xs text-muted-foreground bg-transparent border-0 outline-none focus:ring-0"
        />
      </div>
    </div>
  );
}

export default function NoteEditor({
  note,
  onDeleted,
  onClose,
}: NoteEditorProps) {
  return (
    <Dialog
      open={!!note}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="max-w-2xl w-full p-0 overflow-hidden flex flex-col"
        style={{ height: "min(80vh, 680px)" }}
        data-ocid="notes.modal"
      >
        {note && (
          <NoteEditorInner
            key={note.noteId.toString()}
            note={note}
            onDeleted={onDeleted}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
