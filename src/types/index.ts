import { z } from "zod";

export const roleSchema = z.enum(["stake_leader", "ward_leader", "viewer"]);
export type Role = z.infer<typeof roleSchema>;

export const ageGroupSchema = z.enum(["18-24", "25-36"]);
export type AgeGroup = z.infer<typeof ageGroupSchema>;

export const memberStatusSchema = z.enum([
  "active",
  "less_active",
  "needs_visit",
  "visit_scheduled",
  "moved",
  "do_not_contact",
]);
export type MemberStatus = z.infer<typeof memberStatusSchema>;

export const visitOutcomeSchema = z.enum([
  "successful",
  "no_answer",
  "rescheduled",
  "cancelled",
]);
export type VisitOutcome = z.infer<typeof visitOutcomeSchema>;

export const interactionTypeSchema = z.enum([
  "visit",
  "call",
  "text",
  "message",
  "note",
]);
export type InteractionType = z.infer<typeof interactionTypeSchema>;

export const memberFormSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  address_line1: z.string().optional().nullable(),
  address_line2: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  postal_code: z.string().optional().nullable(),
  country: z.string().default("USA"),
  ward_id: z.string().uuid(),
  age_group: ageGroupSchema,
  status: memberStatusSchema,
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
});
export type MemberFormValues = z.infer<typeof memberFormSchema>;

export const visitFormSchema = z.object({
  member_id: z.string().uuid(),
  scheduled_for: z.string().optional().nullable(),
  completed_at: z.string().optional().nullable(),
  assigned_to: z.string().uuid().optional().nullable(),
  visit_type: z.string().optional().nullable(),
  outcome: visitOutcomeSchema.optional().nullable(),
  notes: z.string().optional().nullable(),
});
export type VisitFormValues = z.infer<typeof visitFormSchema>;

export interface KPIGroup {
  title: string;
  value: string;
  helper?: string;
  trend?: number | null;
}

export interface MapFilters {
  wardId: string | null;
  ageGroup: AgeGroup | "all";
  status: MemberStatus | "all";
  search: string;
}

