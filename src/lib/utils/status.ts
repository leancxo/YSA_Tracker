import type { MemberRow } from "@/types/database";
import type { MemberStatus } from "@/types";

export const STATUS_COLORS: Record<MemberStatus, string> = {
  active: "bg-status-active",
  less_active: "bg-status-less_active",
  needs_visit: "bg-status-needs_visit",
  visit_scheduled: "bg-status-visit_scheduled",
  moved: "bg-status-moved",
  do_not_contact: "bg-status-do_not_contact",
};

export function deriveMemberStatus(member: MemberRow, daysSinceContact: number | null, hasFutureVisit: boolean) {
  if (member.status === "moved" || member.status === "do_not_contact") {
    return member.status;
  }
  if (hasFutureVisit) {
    return "visit_scheduled";
  }
  if (daysSinceContact === null || daysSinceContact > 60) {
    return "needs_visit";
  }
  if (daysSinceContact >= 31) {
    return "less_active";
  }
  return "active";
}

