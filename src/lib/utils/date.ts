import { differenceInCalendarDays, addDays, parseISO } from "date-fns";

export function daysBetween(date?: string | Date | null) {
  if (!date) return null;
  const d = typeof date === "string" ? parseISO(date) : date;
  return differenceInCalendarDays(new Date(), d);
}

export function nextDueDate(lastContact: string | Date | null, cadenceDays = 30) {
  const base = lastContact ? (typeof lastContact === "string" ? parseISO(lastContact) : lastContact) : new Date();
  return addDays(base, cadenceDays);
}

