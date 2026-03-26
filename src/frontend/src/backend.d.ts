import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type NoteId = bigint;
export type Timestamp = bigint;
export interface EncryptedNote {
    title: string;
    body: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}
export interface NoteUpdateResult {
    note?: EncryptedNote;
    success: boolean;
}
export interface NoteIdResult {
    noteId?: NoteId;
    success: boolean;
}
export interface NoteRecord {
    noteId: NoteId;
    noteData: EncryptedNote;
}
export interface NoteDeleteResult {
    success: boolean;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createNote(title: string, body: string): Promise<NoteIdResult>;
    deleteNote(noteId: NoteId): Promise<NoteDeleteResult>;
    getAllNoteRecords(): Promise<Array<NoteRecord>>;
    getAllNotesSorted(): Promise<Array<EncryptedNote>>;
    getCallerUserRole(): Promise<UserRole>;
    getNote(noteId: NoteId): Promise<EncryptedNote | null>;
    isCallerAdmin(): Promise<boolean>;
    updateNote(noteId: NoteId, newTitle: string, newBody: string): Promise<NoteUpdateResult>;
}
