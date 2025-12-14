import type { MemberRow, UserProfileRow, VisitRow } from "@/types/database";

export function canManageStake(profile: UserProfileRow | null) {
  return profile?.role === "stake_leader";
}

export function canManageWard(profile: UserProfileRow | null, wardId: string | null) {
  if (!profile) return false;
  if (profile.role === "stake_leader") return true;
  if (profile.role === "ward_leader") {
    return profile.ward_id === wardId;
  }
  return false;
}

export function canViewMember(profile: UserProfileRow | null, member: MemberRow) {
  if (!profile) return false;
  if (profile.role === "stake_leader") {
    return profile.stake_id === member.stake_id;
  }
  if (profile.role === "ward_leader" || profile.role === "viewer") {
    return profile.ward_id === member.ward_id;
  }
  return false;
}

export function canEditMember(profile: UserProfileRow | null, member: MemberRow) {
  if (!profile) return false;
  if (profile.role === "stake_leader") {
    return profile.stake_id === member.stake_id;
  }
  if (profile.role === "ward_leader") {
    return profile.ward_id === member.ward_id;
  }
  return false;
}

export function canEditVisit(profile: UserProfileRow | null, visit: VisitRow & { member?: MemberRow }) {
  if (!profile) return false;
  if (profile.role === "stake_leader") {
    return profile.stake_id === (visit.member?.stake_id ?? "");
  }
  if (profile.role === "ward_leader") {
    return profile.ward_id === (visit.member?.ward_id ?? "");
  }
  return false;
}

export function scopeMembersFilter(profile: UserProfileRow | null) {
  if (!profile) return {};
  if (profile.role === "stake_leader") {
    return { stake_id: profile.stake_id };
  }
  if (profile.ward_id) {
    return { ward_id: profile.ward_id };
  }
  return {};
}

