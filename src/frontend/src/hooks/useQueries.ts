import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { NoteId } from "../backend";
import { decryptText, deriveKey, encryptText } from "../utils/crypto";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export interface DecryptedNote {
  noteId: bigint;
  title: string;
  body: string;
  createdAt: bigint;
  updatedAt: bigint;
}

function useCryptoKey() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString() ?? null;
  return principal;
}

export function useGetAllNotes() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString() ?? null;

  return useQuery<DecryptedNote[]>({
    queryKey: ["notes", principal],
    queryFn: async () => {
      if (!actor || !principal) return [];
      const key = await deriveKey(principal);
      const records = await actor.getAllNoteRecords();
      const decrypted = await Promise.all(
        records.map(async (record) => {
          const [title, body] = await Promise.all([
            decryptText(key, record.noteData.title),
            decryptText(key, record.noteData.body),
          ]);
          return {
            noteId: record.noteId,
            title,
            body,
            createdAt: record.noteData.createdAt,
            updatedAt: record.noteData.updatedAt,
          };
        }),
      );
      // Sort by updatedAt descending
      return decrypted.sort((a, b) => Number(b.updatedAt - a.updatedAt));
    },
    enabled: !!actor && !actorFetching && !!principal,
  });
}

export function useCreateNote() {
  const { actor } = useActor();
  const principal = useCryptoKey();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, body }: { title: string; body: string }) => {
      if (!actor || !principal) throw new Error("Not authenticated");
      const key = await deriveKey(principal);
      const [encTitle, encBody] = await Promise.all([
        encryptText(key, title),
        encryptText(key, body),
      ]);
      const result = await actor.createNote(encTitle, encBody);
      if (!result.success) throw new Error("Failed to create note");
      return result.noteId!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });
}

export function useUpdateNote() {
  const { actor } = useActor();
  const principal = useCryptoKey();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      noteId,
      title,
      body,
    }: {
      noteId: NoteId;
      title: string;
      body: string;
    }) => {
      if (!actor || !principal) throw new Error("Not authenticated");
      const key = await deriveKey(principal);
      const [encTitle, encBody] = await Promise.all([
        encryptText(key, title),
        encryptText(key, body),
      ]);
      const result = await actor.updateNote(noteId, encTitle, encBody);
      if (!result.success) throw new Error("Failed to update note");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });
}

export function useDeleteNote() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (noteId: NoteId) => {
      if (!actor) throw new Error("Not authenticated");
      const result = await actor.deleteNote(noteId);
      if (!result.success) throw new Error("Failed to delete note");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });
}
