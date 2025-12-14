"use client";

import { useMemo, useState } from "react";
import { MapFilters } from "@/components/map/map-filters";
import { MemberMap } from "@/components/map/member-map";
import { MemberDrawer } from "@/components/members/member-drawer";
import type { MemberRow } from "@/types/database";
import type { MapFilters as FilterState } from "@/types";

interface MapMember
  extends Pick<
      MemberRow,
      | "id"
      | "first_name"
      | "last_name"
      | "latitude"
      | "longitude"
      | "status"
      | "age_group"
      | "ward_id"
      | "email"
      | "phone"
      | "address_line1"
      | "address_line2"
      | "city"
      | "state"
      | "postal_code"
      | "last_contact_at"
      | "next_contact_due_at"
      | "stake_id"
    > {
  ward?: { id: string; name: string | null };
}

interface WardOption {
  id: string;
  name: string;
}

interface MapViewProps {
  wards: WardOption[];
  members: MapMember[];
  initialWardId?: string | null;
}

const DEFAULT_FILTERS: FilterState = {
  wardId: null,
  status: "all",
  ageGroup: "all",
  search: "",
};

export function MapView({ wards, members, initialWardId }: MapViewProps) {
  const [filters, setFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    wardId: initialWardId ?? (wards.length === 1 ? wards[0]?.id ?? null : null),
  });
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      if (filters.wardId && member.ward_id !== filters.wardId) return false;
      if (filters.status !== "all" && member.status !== filters.status) return false;
      if (filters.ageGroup !== "all" && member.age_group !== filters.ageGroup) return false;
      if (filters.search) {
        const term = filters.search.toLowerCase();
        const target = `${member.first_name} ${member.last_name} ${member.email}`.toLowerCase();
        if (!target.includes(term)) return false;
      }
      return true;
    });
  }, [filters, members]);

  const selectedMember = selectedMemberId
    ? members.find((member) => member.id === selectedMemberId) ?? null
    : null;

  return (
    <div className="space-y-6">
      <MapFilters wards={wards} filters={filters} onChange={setFilters} />
      <MemberMap members={filteredMembers} onSelectMember={setSelectedMemberId} />
      <MemberDrawer member={selectedMember} open={selectedMemberId !== null} onOpenChange={(open) => !open && setSelectedMemberId(null)} />
    </div>
  );
}

