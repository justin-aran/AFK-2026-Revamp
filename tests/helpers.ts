import { findEvent } from "../src/data/events.ts";

export const event = (slug: string) => {
  const found = findEvent(slug);
  if (!found) throw new Error(`No event ${slug}`);
  return found;
};

export const studentNo = (n: number) => `2023-${String(n).padStart(5, "0")}-MN-0`;

export function form(people: number, extra: Record<string, string> = {}, firstNo = 1): FormData {
  const data = new FormData();
  const values: Record<string, string> = {
    teamName: "Team Kanto",
    section: "BSIT 3-1",
    email: "juan@example.com",
    phone: "0917 123 4567",
    consent: "yes",
  };
  for (let i = 0; i < people; i++) {
    values[`name-${i}`] = `Player ${i}`;
    values[`studentNo-${i}`] = studentNo(firstNo + i);
  }
  for (const [k, v] of Object.entries({ ...values, ...extra })) data.set(k, v);
  return data;
}
