import type { PostgrestError } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "./server";
import type { MemberRow, UserProfileRow, VisitRow } from "@/types/database";
import type { AgeGroup, MemberStatus } from "@/types";

export interface ProfileWithContext extends UserProfileRow {
  stake?: { id: string; name: string } | null;
  ward?: { id: string; name: string; contact_cadence_days: number } | null;
}

export async function fetchSessionProfile() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) throw sessionError;
  if (!session?.user) return { session: null, profile: null };

  const { data: profile, error } = await supabase
    .from("user_profiles")
    .select(
      `
        *,
        stake:stakes(id, name),
        ward:wards(id, name, contact_cadence_days)
      `
    )
    .eq("id", session.user.id)
    .maybeSingle<ProfileWithContext>();

  if (error) throw error;

  return { session, profile };
}

export interface MemberFilters {
  wardId?: string | null;
  ageGroup?: AgeGroup | "all";
  status?: MemberStatus | "all";
  search?: string;
  limit?: number;
  offset?: number;
}

export async function fetchMembers(filters: MemberFilters = {}) {
  const supabase = await createServerSupabaseClient();
  const limit = filters.limit ?? 50;
  const offset = filters.offset ?? 0;

  let query = supabase
    .from("members")
    .select(
      `
        *,
        ward:wards(id, name),
        stake:stakes(id, name)
      `,
      { count: "exact" }
    )
    .order("last_contact_at", { ascending: true, nullsFirst: true })
    .range(offset, offset + limit - 1);

  if (filters.wardId && filters.wardId !== "all") {
    query = query.eq("ward_id", filters.wardId);
  }
  if (filters.ageGroup && filters.ageGroup !== "all") {
    query = query.eq("age_group", filters.ageGroup);
  }
  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }
  if (filters.search) {
    const searchTerm = `%${filters.search}%`;
    query = query.or(
      `first_name.ilike.${searchTerm},last_name.ilike.${searchTerm},email.ilike.${searchTerm}`
    );
  }

  const { data, error, count } = await query;
  if (error) throw error;
  return { members: data ?? [], total: count ?? 0 };
}

export async function fetchMemberById(id: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("members")
    .select(
      `
        *,
        ward:wards(id, name, contact_cadence_days),
        stake:stakes(id, name)
      `
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchMemberHistory(memberId: string) {
  const supabase = await createServerSupabaseClient();
  const [visits, interactions] = await Promise.all([
    supabase
      .from("visits")
      .select(
        `
          *,
          assigned:user_profiles!visits_assigned_to_fkey(id, full_name)
        `
      )
      .eq("member_id", memberId)
      .order("scheduled_for", { ascending: false }),
    supabase
      .from("interactions")
      .select(
        `
          *,
          actor:user_profiles!interactions_actor_id_fkey(id, full_name)
        `
      )
      .eq("member_id", memberId)
      .order("occurred_at", { ascending: false }),
  ]);

  if (visits.error) throw visits.error;
  if (interactions.error) throw interactions.error;

  return {
    visits: visits.data as (VisitRow & { assigned: { full_name: string } | null })[] | null,
    interactions: interactions.data as {
      id: string;
      interaction_type: string;
      summary: string | null;
      occurred_at: string | null;
      actor: { full_name: string } | null;
    }[] | null,
  };
}

export async function fetchDashboardData(stakeId?: string | null, wardId?: string | null) {
  const supabase = await createServerSupabaseClient();
  let memberQuery = supabase.from("members").select("*", { count: "exact", head: true });
  if (wardId) {
    memberQuery = memberQuery.eq("ward_id", wardId);
  } else if (stakeId) {
    memberQuery = memberQuery.eq("stake_id", stakeId);
  }

  let needsVisitQuery = supabase
    .from("v_members_needing_contact")
    .select("id", { count: "exact", head: true });
  if (wardId) {
    needsVisitQuery = needsVisitQuery.eq("ward_id", wardId);
  } else if (stakeId) {
    needsVisitQuery = needsVisitQuery.eq("stake_id", stakeId);
  }

  let engagementQuery = supabase.from("v_ward_engagement").select("*");
  if (wardId) {
    engagementQuery = engagementQuery.eq("ward_id", wardId);
  }

  const needsListQuery = supabase
    .from("members")
    .select("*")
    .eq("status", "needs_visit")
    .order("last_contact_at", { ascending: true, nullsFirst: true })
    .limit(20);
  if (wardId) {
    needsListQuery.eq("ward_id", wardId);
  } else if (stakeId) {
    needsListQuery.eq("stake_id", stakeId);
  }

  let upcomingVisitsQuery = supabase
    .from("visits")
    .select("id, member:members!inner(ward_id, stake_id)", { count: "exact", head: true })
    .gte("scheduled_for", new Date().toISOString().slice(0, 10))
    .is("completed_at", null);
  if (wardId) {
    upcomingVisitsQuery = upcomingVisitsQuery.eq("member.ward_id", wardId);
  } else if (stakeId) {
    upcomingVisitsQuery = upcomingVisitsQuery.eq("member.stake_id", stakeId);
  }

  const statusBreakdownQuery = (() => {
    let query = supabase.from("members").select("status");
    if (wardId) {
      query = query.eq("ward_id", wardId);
    } else if (stakeId) {
      query = query.eq("stake_id", stakeId);
    }
    return query;
  })();

  const completionPromise = supabase.from("v_visit_completion_rate").select("*").maybeSingle();

  const [memberCount, needingVisit, engagement, completion, needsList, upcomingVisits, statusBreakdown] = await Promise.all([
    memberQuery,
    needsVisitQuery,
    engagementQuery,
    completionPromise,
    needsListQuery,
    upcomingVisitsQuery,
    statusBreakdownQuery,
  ]);

  if (memberCount.error) throw memberCount.error;
  if (needingVisit.error) throw needingVisit.error;
  if (engagement.error) throw engagement.error;
  if (completion.error) throw completion.error;
  if (needsList.error) throw needsList.error;
  if (upcomingVisits.error) throw upcomingVisits.error;
  if (statusBreakdown.error) throw statusBreakdown.error;

  const statusCounts = (statusBreakdown.data ?? []).reduce<Record<string, number>>((acc, row) => {
    const key = row.status as string;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  return {
    memberTotal: memberCount.count ?? 0,
    needingVisit: needingVisit.count ?? 0,
    engagement: engagement.data ?? [],
    visitCompletion: completion.data ?? null,
    upcomingVisits: upcomingVisits.count ?? 0,
    needsList: needsList.data ?? [],
    statusCounts,
  };
}

export async function upsertMember(payload: Partial<MemberRow> & { id?: string }) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from("members").upsert(payload).select().maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchMembersForMap(stakeId: string | null, wardId: string | null, search?: string) {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("members")
    .select(
      `
        id,
        first_name,
        last_name,
        email,
        phone,
        address_line1,
        address_line2,
        city,
        state,
        postal_code,
        last_contact_at,
        next_contact_due_at,
        latitude,
        longitude,
        status,
        age_group,
        ward_id,
        stake_id,
        ward:wards(id, name)
      `
    )
    .not("latitude", "is", null)
    .not("longitude", "is", null);

  if (wardId) {
    query = query.eq("ward_id", wardId);
  } else if (stakeId) {
    query = query.eq("stake_id", stakeId);
  }
  if (search) {
    const term = `%${search}%`;
    query = query.or(`first_name.ilike.${term},last_name.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function insertVisit(payload: Partial<VisitRow>) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from("visits").insert(payload).select().maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateVisitStatus(id: string, payload: Partial<VisitRow>) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from("visits").update(payload).eq("id", id).select().maybeSingle();
  if (error) throw error;
  return data;
}

export async function insertInteraction(payload: {
  member_id: string;
  interaction_type: string;
  summary?: string | null;
  actor_id?: string | null;
  occurred_at?: string | null;
}) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("interactions")
    .insert({
      ...payload,
      occurred_at: payload.occurred_at ?? new Date().toISOString(),
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export function handleSupabaseError(error: PostgrestError | null) {
  if (!error) return;
  console.error("[Supabase]", error.code, error.message);
  throw new Error(error.message);
}

export async function fetchVisitsForScope(profile: ProfileWithContext) {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("visits")
    .select(
      `
        *,
        member:members(id, first_name, last_name, ward_id),
        assignee:user_profiles!visits_assigned_to_fkey(full_name)
      `
    )
    .order("scheduled_for", { ascending: true, nullsFirst: true });

  if (profile.role === "stake_leader" && profile.stake_id) {
    query = query.eq("member.stake_id", profile.stake_id);
  } else if (profile.ward_id) {
    query = query.eq("member.ward_id", profile.ward_id);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function fetchReports(profile: ProfileWithContext) {
  const supabase = await createServerSupabaseClient();

  let wardEngagementQuery = supabase.from("v_ward_engagement").select("*");
  if (profile.role !== "stake_leader" && profile.ward_id) {
    wardEngagementQuery = wardEngagementQuery.eq("ward_id", profile.ward_id);
  }

  let needsVisitQuery = supabase.from("v_members_needing_contact").select("*");
  if (profile.role === "stake_leader" && profile.stake_id) {
    needsVisitQuery = needsVisitQuery.eq("stake_id", profile.stake_id);
  }
  if (profile.ward_id) {
    needsVisitQuery = needsVisitQuery.eq("ward_id", profile.ward_id);
  }

  const moveQuery = supabase.from("v_move_in_out").select("*").limit(12);

  const [wardEngagement, needsVisit, moveStats] = await Promise.all([
    wardEngagementQuery,
    needsVisitQuery,
    moveQuery,
  ]);

  if (wardEngagement.error) throw wardEngagement.error;
  if (needsVisit.error) throw needsVisit.error;
  if (moveStats.error) throw moveStats.error;

  return {
    wardEngagement: wardEngagement.data ?? [],
    needsVisit: needsVisit.data ?? [],
    moveStats: moveStats.data ?? [],
  };
}

export async function fetchWardsForProfile(profile: ProfileWithContext) {
  const supabase = await createServerSupabaseClient();
  if (profile.role === "stake_leader" && profile.stake_id) {
    const { data, error } = await supabase.from("wards").select("id, name").eq("stake_id", profile.stake_id).order("name");
    if (error) throw error;
    return data ?? [];
  }

  if (profile.ward_id) {
    return [
      {
        id: profile.ward_id,
        name: profile.ward?.name ?? "Assigned Ward",
      },
    ];
  }

  return [];
}

