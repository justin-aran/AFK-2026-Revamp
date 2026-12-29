import type { SavedRegistration } from "./store.ts";

const HEADER = [
  "Reference", "Event", "Game", "Team", "Role", "Name", "Student No.",
  "Section", "Email", "Mobile", "Registered (Manila)",
];

export function cell(value: string): string {
  // Spreadsheets run cells that start with these as formulas, so turn them into text.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export const manilaTime = (iso: string) =>
  new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });

/** One line per person, so the sheet doubles as an attendance list. */
export function toCsv(registrations: SavedRegistration[], eventTitle: (slug: string) => string): string {
  const lines = registrations.flatMap((r) =>
    r.participants.map((p, i) => [
      r.ref, eventTitle(r.eventSlug), r.division, r.teamName,
      r.participants.length === 1 ? "Entrant" : i === 0 ? "Captain" : "Member",
      p.name, p.studentNo, r.section, r.email, r.phone, manilaTime(r.createdAt),
    ]),
  );
  // The BOM makes Excel read names like Niño correctly.
  return "\uFEFF" + [HEADER, ...lines].map((line) => line.map(cell).join(",")).join("\r\n") + "\r\n";
}
