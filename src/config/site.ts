// Everything that changes from one AFK to the next lives here and in src/data/events.ts.
import { deadlineLabel, endOf, monthDay, rangeLabel, startOf } from "../lib/dates.ts";

// Manila time, in order. The site opens, closes, goes live and finishes from these on its own.
export const eventDays = ["2026-05-13", "2026-05-14", "2026-05-15", "2026-05-18", "2026-05-19"] as const;
const registrationCloses = new Date("2026-05-09T23:59:59+08:00");

export const schedule = {
  registrationCloses,
  eventStarts: startOf(eventDays[0]),
  eventEnds: endOf(eventDays[eventDays.length - 1]!),
};

const year = eventDays[0].slice(0, 4);

export const site = {
  name: `AFK ${year}`,
  fullName: `Away From Keyboard ${year}`,
  year,
  theme: "A New Beginning with CCIS",
  organizer: "PUP CCIS Student Council",
  venue: "Bulwagang Balagtas, Bulwagang Bonifacio, & Claro M. Recto Hall",
  // Worded from the dates above, so they can never disagree.
  dateLabel: rangeLabel(eventDays),
  firstDayLabel: monthDay(schedule.eventStarts),
  deadlineLabel: deadlineLabel(registrationCloses),
  email: "thepupccisafk@gmail.com",
  facebook: "https://www.facebook.com/share/1DSPrYbqst/",
  instagram: "https://www.instagram.com/pupccisafk",
} as const;
