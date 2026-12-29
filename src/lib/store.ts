import { randomInt } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { AfkEvent } from "../data/events.ts";
import type { Participant, Registration } from "./registration.ts";

const SCHEMA = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS registrations (
    id         INTEGER PRIMARY KEY,
    ref        TEXT NOT NULL UNIQUE,
    event_slug TEXT NOT NULL,
    division   TEXT NOT NULL,
    team_name  TEXT NOT NULL,
    email      TEXT NOT NULL,
    phone      TEXT NOT NULL,
    section    TEXT NOT NULL,
    created_at TEXT NOT NULL
  ) STRICT;

  -- The UNIQUE rule is what stops one student joining the same event twice.
  CREATE TABLE IF NOT EXISTS participants (
    id              INTEGER PRIMARY KEY,
    registration_id INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    event_slug      TEXT NOT NULL,
    division        TEXT NOT NULL,
    name            TEXT NOT NULL,
    student_no      TEXT NOT NULL,
    UNIQUE (event_slug, division, student_no)
  ) STRICT;
  CREATE INDEX IF NOT EXISTS participants_registration ON participants(registration_id);
`;

// No 0/O or 1/I/L, so a reference survives being read aloud at the booth.
const REF_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const newRef = () =>
  "AFK-" + Array.from({ length: 8 }, () => REF_ALPHABET[randomInt(REF_ALPHABET.length)]).join("");

export type CreateResult =
  | { ok: true; ref: string }
  | { ok: false; reason: "full" }
  | { ok: false; reason: "duplicate"; participantIndex: number };

export interface SavedRegistration extends Registration {
  id: number;
  ref: string;
  eventSlug: string;
  createdAt: string;
}

interface Row {
  id: number;
  ref: string;
  event_slug: string;
  division: string;
  team_name: string;
  email: string;
  phone: string;
  section: string;
  created_at: string;
}

export class Store {
  #db: DatabaseSync;

  constructor(path: string) {
    this.#db = new DatabaseSync(path);
    this.#db.exec(SCHEMA);
  }

  create(event: AfkEvent, entry: Registration): CreateResult {
    // IMMEDIATE takes the write lock first, so two last-slot entries cannot both pass the check.
    this.#db.exec("BEGIN IMMEDIATE");
    try {
      const result = this.#insert(event, entry);
      this.#db.exec(result.ok ? "COMMIT" : "ROLLBACK");
      return result;
    } catch (error) {
      this.#db.exec("ROLLBACK");
      throw error;
    }
  }

  #insert(event: AfkEvent, entry: Registration): CreateResult {
    if (this.isFull(event)) return { ok: false, reason: "full" };

    const taken = this.#db.prepare(
      "SELECT 1 FROM participants WHERE event_slug = ? AND division = ? AND student_no = ?",
    );
    const participantIndex = entry.participants.findIndex((p) =>
      taken.get(event.slug, entry.division, p.studentNo),
    );
    if (participantIndex >= 0) return { ok: false, reason: "duplicate", participantIndex };

    const ref = newRef();
    const { lastInsertRowid } = this.#db
      .prepare(
        `INSERT INTO registrations (ref, event_slug, division, team_name, email, phone, section, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(ref, event.slug, entry.division, entry.teamName, entry.email, entry.phone, entry.section, new Date().toISOString());

    const addParticipant = this.#db.prepare(
      "INSERT INTO participants (registration_id, event_slug, division, name, student_no) VALUES (?, ?, ?, ?, ?)",
    );
    for (const p of entry.participants) {
      addParticipant.run(lastInsertRowid, event.slug, entry.division, p.name, p.studentNo);
    }
    return { ok: true, ref };
  }

  isFull(event: AfkEvent): boolean {
    return event.capacity !== undefined && (this.counts().get(event.slug) ?? 0) >= event.capacity;
  }

  counts(): Map<string, number> {
    const rows = this.#db
      .prepare("SELECT event_slug, COUNT(*) AS total FROM registrations GROUP BY event_slug")
      .all() as { event_slug: string; total: number }[];
    return new Map(rows.map((row) => [row.event_slug, row.total]));
  }

  /** Newest first. The search matches reference, team, email, name or student number. */
  list(filter: { eventSlug?: string; search?: string } = {}): SavedRegistration[] {
    const search = filter.search?.trim() ?? "";
    const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
    const rows = this.#db
      .prepare(
        `SELECT * FROM registrations r
         WHERE (:event = '' OR r.event_slug = :event)
           AND (:search = '' OR r.ref LIKE :pattern ESCAPE '\\' OR r.team_name LIKE :pattern ESCAPE '\\'
             OR r.email LIKE :pattern ESCAPE '\\' OR EXISTS (
               SELECT 1 FROM participants p WHERE p.registration_id = r.id
                 AND (p.name LIKE :pattern ESCAPE '\\' OR p.student_no LIKE :pattern ESCAPE '\\')))
         ORDER BY r.id DESC`,
      )
      .all({ event: filter.eventSlug ?? "", search, pattern }) as unknown as Row[];
    return rows.map((row) => this.#hydrate(row));
  }

  findByRef(ref: string): SavedRegistration | undefined {
    const row = this.#db.prepare("SELECT * FROM registrations WHERE ref = ?").get(ref) as unknown as Row | undefined;
    return row && this.#hydrate(row);
  }

  remove(id: number): boolean {
    return this.#db.prepare("DELETE FROM registrations WHERE id = ?").run(id).changes > 0;
  }

  /** Throws if the database cannot be read. */
  ping(): void {
    this.#db.prepare("SELECT 1 FROM registrations LIMIT 1").get();
  }

  close(): void {
    this.#db.close();
  }

  #hydrate(row: Row): SavedRegistration {
    const participants = this.#db
      .prepare("SELECT name, student_no AS studentNo FROM participants WHERE registration_id = ? ORDER BY id")
      .all(row.id) as unknown as Participant[];
    return {
      id: row.id,
      ref: row.ref,
      eventSlug: row.event_slug,
      division: row.division,
      teamName: row.team_name,
      email: row.email,
      phone: row.phone,
      section: row.section,
      createdAt: row.created_at,
      participants,
    };
  }
}

let shared: Store | undefined;

/** The one database for this server, opened on first use. */
export function store(): Store {
  if (!shared) {
    const dir = process.env.DATA_DIR || "./data";
    mkdirSync(dir, { recursive: true });
    shared = new Store(join(dir, "afk.sqlite"));
  }
  return shared;
}
