import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type NoteId = Nat;
  type Timestamp = Int;

  type EncryptedNote = {
    title : Text;
    body : Text;
    createdAt : Timestamp;
    updatedAt : Timestamp;
  };

  module EncryptedNote {
    public func compare(note1 : EncryptedNote, note2 : EncryptedNote) : Order.Order {
      Int.compare(note1.createdAt, note2.createdAt);
    };
  };

  type NoteRecord = {
    noteId : NoteId;
    noteData : EncryptedNote;
  };

  module NoteRecord {
    public func compareByCreatedAt(record1 : NoteRecord, record2 : NoteRecord) : Order.Order {
      EncryptedNote.compare(record1.noteData, record2.noteData);
    };
  };

  let notes = Map.empty<Principal, Map.Map<NoteId, EncryptedNote>>();
  let nextNoteIds = Map.empty<Principal, NoteId>();

  public type NoteIdResult = {
    success : Bool;
    noteId : ?NoteId;
  };

  public type NoteUpdateResult = {
    success : Bool;
    note : ?EncryptedNote;
  };

  public type NoteDeleteResult = {
    success : Bool;
  };

  // Auto-register caller as #user on first access (anonymous rejected)
  func ensureRegistered(caller : Principal) {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous callers are not allowed");
    };
    if (not accessControlState.userRoles.containsKey(caller)) {
      if (not accessControlState.adminAssigned) {
        accessControlState.userRoles.add(caller, #admin);
        accessControlState.adminAssigned := true;
      } else {
        accessControlState.userRoles.add(caller, #user);
      };
    };
  };

  public shared ({ caller }) func createNote(title : Text, body : Text) : async NoteIdResult {
    ensureRegistered(caller);
    initializeUserDataIfNeeded(caller);

    let newNoteId = getNextNoteId(caller);
    let timestamp = Time.now();

    let encryptedNote : EncryptedNote = {
      title;
      body;
      createdAt = timestamp;
      updatedAt = timestamp;
    };

    let userNotes = notes.get(caller).unwrap();
    userNotes.add(newNoteId, encryptedNote);
    nextNoteIds.add(caller, newNoteId + 1);

    { success = true; noteId = ?newNoteId };
  };

  public query ({ caller }) func getNote(noteId : NoteId) : async ?EncryptedNote {
    if (caller.isAnonymous()) { Runtime.trap("Anonymous callers are not allowed") };
    initializeUserDataIfNeeded(caller);
    let userNotes = notes.get(caller).unwrap();
    userNotes.get(noteId);
  };

  public query ({ caller }) func getAllNotesSorted() : async [EncryptedNote] {
    if (caller.isAnonymous()) { Runtime.trap("Anonymous callers are not allowed") };
    initializeUserDataIfNeeded(caller);
    let userNotes = notes.get(caller).unwrap();
    let allNotes = userNotes.entries().map(func((noteId, noteData)) { noteData });
    allNotes.toArray().sort();
  };

  public query ({ caller }) func getAllNoteRecords() : async [NoteRecord] {
    if (caller.isAnonymous()) { Runtime.trap("Anonymous callers are not allowed") };
    initializeUserDataIfNeeded(caller);

    let userNotes = notes.get(caller).unwrap();
    let noteRecords = userNotes.entries().map(
      func((noteId, noteData)) {
        { noteId; noteData };
      }
    );
    noteRecords.toArray().sort(NoteRecord.compareByCreatedAt);
  };

  public shared ({ caller }) func updateNote(noteId : NoteId, newTitle : Text, newBody : Text) : async NoteUpdateResult {
    ensureRegistered(caller);
    initializeUserDataIfNeeded(caller);

    let userNotes = notes.get(caller).unwrap();
    if (not userNotes.containsKey(noteId)) {
      Runtime.trap("Note does not exist");
    };

    let oldNote = userNotes.get(noteId).unwrap();
    let updatedNote : EncryptedNote = {
      title = newTitle;
      body = newBody;
      createdAt = oldNote.createdAt;
      updatedAt = Time.now();
    };
    userNotes.add(noteId, updatedNote);

    { success = true; note = ?updatedNote };
  };

  public shared ({ caller }) func deleteNote(noteId : NoteId) : async NoteDeleteResult {
    ensureRegistered(caller);
    initializeUserDataIfNeeded(caller);

    let userNotes = notes.get(caller).unwrap();
    if (not userNotes.containsKey(noteId)) {
      Runtime.trap("Note does not exist");
    };
    userNotes.remove(noteId);

    { success = true };
  };

  func initializeUserDataIfNeeded(user : Principal) {
    if (not notes.containsKey(user)) {
      notes.add(user, Map.empty<NoteId, EncryptedNote>());
    };
    if (not nextNoteIds.containsKey(user)) {
      nextNoteIds.add(user, 0);
    };
  };

  func getNextNoteId(user : Principal) : NoteId {
    switch (nextNoteIds.get(user)) {
      case (null) { Runtime.trap("User note counter not initialized") };
      case (?nextId) { nextId };
    };
  };
};
