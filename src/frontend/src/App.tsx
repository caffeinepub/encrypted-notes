import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Plus, Search } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import LoginScreen from "./components/LoginScreen";
import NoteEditor from "./components/NoteEditor";
import NotesList from "./components/NotesList";
import SettingsPanel from "./components/SettingsPanel";
import Sidebar from "./components/Sidebar";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCreateNote, useGetAllNotes } from "./hooks/useQueries";
import type { DecryptedNote } from "./hooks/useQueries";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const [activeTab, setActiveTab] = useState<"notes" | "settings">("notes");
  const [selectedNote, setSelectedNote] = useState<DecryptedNote | null>(null);
  const [search, setSearch] = useState("");

  const { data: notes = [], isLoading: notesLoading } = useGetAllNotes();
  const createNote = useCreateNote();

  const handleNewNote = async () => {
    try {
      const result = await createNote.mutateAsync({
        title: "New Note",
        body: "",
      });
      toast.success("Note created");
      // Find the newly created note and open it
      if (result) {
        // result may be the noteId or the note itself depending on backend
        // We'll let the notes list update and trust the user to click
      }
    } catch {
      toast.error("Failed to create note");
    }
  };

  const handleNoteDeleted = () => {
    setSelectedNote(null);
  };

  const handleNoteClose = () => {
    setSelectedNote(null);
  };

  const handleSelectNote = (note: DecryptedNote) => {
    setSelectedNote(note);
    setActiveTab("notes");
  };

  // Keep selectedNote in sync with updated notes data
  const currentNote = selectedNote
    ? (notes.find((n) => n.noteId === selectedNote.noteId) ?? selectedNote)
    : null;

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div
          data-ocid="app.loading_state"
          className="flex flex-col items-center gap-3"
        >
          <div
            className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
            style={{
              borderColor: "oklch(var(--teal))",
              borderTopColor: "transparent",
            }}
          />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <Toaster />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Toaster />

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewNote={handleNewNote}
        isCreating={createNote.isPending}
      />

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex-1 flex flex-col min-h-screen overflow-hidden"
      >
        {/* Top bar */}
        <header className="sticky top-0 z-10 bg-background/90 backdrop-blur-sm border-b border-border px-6 py-3 flex items-center gap-4">
          <div className="flex-1 max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                data-ocid="notes.search_input"
                type="text"
                placeholder="Search your notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-4 text-sm rounded-full border border-border bg-secondary/60 text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 transition-shadow"
                style={
                  {
                    "--tw-ring-color": "oklch(var(--teal) / 0.3)",
                  } as React.CSSProperties
                }
              />
            </div>
          </div>
          <Button
            data-ocid="notes.primary_button"
            onClick={handleNewNote}
            disabled={createNote.isPending}
            size="sm"
            className="h-9 px-4 font-semibold text-sm rounded-full text-white flex-shrink-0"
            style={{ background: "oklch(var(--teal))" }}
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Note
          </Button>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-auto p-6">
          {activeTab === "settings" ? (
            <SettingsPanel />
          ) : (
            <NotesList
              notes={notes}
              selectedId={currentNote?.noteId ?? null}
              onSelect={handleSelectNote}
              search={search}
              isLoading={notesLoading}
            />
          )}
        </main>
      </motion.div>

      {/* Note editor dialog */}
      <NoteEditor
        note={currentNote}
        onDeleted={handleNoteDeleted}
        onClose={handleNoteClose}
      />
    </div>
  );
}
