import { isTeamEvent, type AfkEvent } from "../data/events.ts";

export interface Participant {
  name: string;
  studentNo: string;
}

export interface Registration {
  division: string;
  teamName: string;
  email: string;
  phone: string;
  section: string;
  /** The first participant is the captain, or the only entrant. */
  participants: Participant[];
}

export type FieldErrors = Record<string, string>;
export type ParseResult = { ok: true; data: Registration } | { ok: false; errors: FieldErrors };

const STUDENT_NO = /^\d{4}-\d{5}-[A-Z]{2}-\d$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^09\d{9}$/;

export function parseRegistration(event: AfkEvent, form: FormData): ParseResult {
  const errors: FieldErrors = {};

  const text = (field: string, max: number) => {
    const raw = form.get(field);
    const value = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ") : "";
    if (value.length > max) errors[field] = `Keep this under ${max} characters.`;
    return value;
  };
  const required = (field: string, max: number, message: string) => {
    const value = text(field, max);
    if (!value) errors[field] = message;
    return value;
  };

  let division = "";
  if (event.divisions) {
    division = text("division", 60);
    if (!event.divisions.options.includes(division)) errors.division = "Choose one to enter.";
  }

  const teamName = isTeamEvent(event) ? required("teamName", 60, "Enter your team name.") : "";
  const section = required("section", 40, "Enter your program, year and section.");

  const email = required("email", 120, "Enter an email address we can reach you at.").toLowerCase();
  if (email && !EMAIL.test(email)) errors.email ??= "Check the email, like juan@gmail.com.";

  // Accept 0917 123 4567, 0917-123-4567 and +63 917 123 4567.
  const phone = required("phone", 30, "Enter a mobile number.")
    .replace(/[^\d+]/g, "")
    .replace(/^\+?63/, "0");
  if (!errors.phone && !PHONE.test(phone)) errors.phone = "Use an 11-digit mobile number, like 0917 123 4567.";

  const participants: Participant[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < event.team.max; i++) {
    const nameField = `name-${i}`;
    const numberField = `studentNo-${i}`;
    const name = text(nameField, 100);
    const studentNo = text(numberField, 20).toUpperCase();

    if (i >= event.team.min && !name && !studentNo) continue;
    if (!name) errors[nameField] ??= "Enter the full name.";
    if (!STUDENT_NO.test(studentNo)) errors[numberField] ??= "Use the format 2023-12345-MN-0.";
    else if (seen.has(studentNo)) errors[numberField] = "This student number is already on the team.";
    seen.add(studentNo);
    participants.push({ name, studentNo });
  }

  if (form.get("consent") !== "yes") errors.consent = "We need your consent to process the registration.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { division, teamName, email, phone, section, participants } };
}
