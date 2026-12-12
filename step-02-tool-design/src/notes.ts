// Shared note storage helpers and types. Tools never touch KV directly.

// TS note: a branded-looking alias keeps "the id of a note" readable in signatures.
export type NoteId = string;

// What we store as the KV value.
export interface Note {
  id: NoteId;
  title: string;
  body: string;
  createdAt: string; // ISO 8601
}

// What we keep in KV *metadata*: enough to list notes without reading each value.
export interface NoteSummary {
  id: NoteId;
  title: string;
  createdAt: string;
}

const PREFIX = "note:";
export const keyFor = (id: NoteId): string => `${PREFIX}${id}`;
export const NOTE_PREFIX = PREFIX;
// Note ids look like "n_" plus 12 hex characters; the schema enforces this.
export const NOTE_ID_PATTERN = /^n_[0-9a-f]{12}$/;

export function newNoteId(): NoteId {
  // TS note: `crypto` is a Web API global in Workers, so no import is needed.
  return `n_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
}
