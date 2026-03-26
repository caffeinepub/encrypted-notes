import { FileText } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { DecryptedNote } from "../hooks/useQueries";

function formatRelativeTime(timestamp: bigint): string {
  const ms = Number(timestamp / 1_000_000n);
  const diff = Date.now() - ms;
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ms).toLocaleDateString();
}

interface NotesListProps {
  notes: DecryptedNote[];
  selectedId: bigint | null;
  onSelect: (note: DecryptedNote) => void;
  search: string;
  isLoading: boolean;
}

export default function NotesList({
  notes,
  selectedId,
  onSelect,
  search,
  isLoading,
}: NotesListProps) {
  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.body.toLowerCase().includes(search.toLowerCase()),
  );

  if (isLoading) {
    return (
      <div
        data-ocid="notes.loading_state"
        className="columns-2 md:columns-3 lg:columns-4 gap-4"
      >
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="break-inside-avoid mb-4 rounded-xl border border-border bg-card p-4 space-y-2"
            style={{ boxShadow: "0 1px 4px oklch(0 0 0 / 0.06)" }}
          >
            <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
            <div className="h-3 bg-muted rounded animate-pulse w-full" />
            <div className="h-3 bg-muted rounded animate-pulse w-5/6" />
            <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div
        data-ocid="notes.empty_state"
        className="flex flex-col items-center justify-center py-24 px-6 text-center"
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: "oklch(var(--accent))" }}
        >
          <FileText
            className="w-8 h-8"
            style={{ color: "oklch(var(--teal))" }}
          />
        </div>
        <p className="text-base font-semibold text-foreground">
          {search ? "No notes match your search" : "No notes yet"}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          {search
            ? "Try a different search term"
            : 'Click "New Note" to get started'}
        </p>
      </div>
    );
  }

  return (
    <AnimatePresence initial={false}>
      <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
        {filtered.map((note, idx) => (
          <motion.button
            key={note.noteId.toString()}
            data-ocid={`notes.item.${idx + 1}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03, duration: 0.2 }}
            onClick={() => onSelect(note)}
            className="break-inside-avoid mb-4 w-full text-left rounded-xl border border-border bg-card p-4 transition-all duration-150 hover:shadow-md hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2"
            style={
              {
                boxShadow:
                  selectedId === note.noteId
                    ? "0 0 0 2px oklch(var(--teal)), 0 2px 8px oklch(0 0 0 / 0.08)"
                    : "0 1px 4px oklch(0 0 0 / 0.06)",
                "--tw-ring-color": "oklch(var(--teal) / 0.5)",
              } as React.CSSProperties
            }
          >
            {note.title && (
              <h3 className="text-sm font-semibold text-foreground mb-1.5 truncate">
                {note.title}
              </h3>
            )}
            {note.body && (
              <p
                className="text-xs text-muted-foreground leading-relaxed"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 6,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {note.body}
              </p>
            )}
            <p
              className="text-xs mt-2.5 pt-2 border-t border-border"
              style={{ color: "oklch(var(--muted-foreground))" }}
            >
              {formatRelativeTime(note.updatedAt)}
            </p>
          </motion.button>
        ))}
      </div>
    </AnimatePresence>
  );
}
