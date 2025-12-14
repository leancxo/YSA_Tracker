import { redirect } from "next/navigation";
import { fetchMembers, fetchSessionProfile, fetchWardsForProfile, type MemberFilters } from "@/lib/supabase/queries";
import { MembersFilters } from "@/components/members/members-filters";
import { MembersTable } from "@/components/members/members-table";
import { MembersPagination } from "@/components/members/members-pagination";
import type { MemberRow } from "@/types/database";

const PAGE_SIZE = 25;

interface MembersPageProps {
  searchParams: {
    page?: string;
    status?: string;
    age?: string;
    ward?: string;
    search?: string;
  };
}

export default async function MembersPage({ searchParams }: MembersPageProps) {
  const { profile } = await fetchSessionProfile();
  if (!profile) {
    redirect("/auth/sign-in");
  }

  const page = Math.max(1, Number(searchParams.page ?? "1"));
  const statusParam = (searchParams.status ?? "all") as MemberFilters["status"];
  const ageParam = (searchParams.age ?? "all") as MemberFilters["ageGroup"];
  const wardParam =
    searchParams.ward ?? (profile.role === "stake_leader" ? "all" : profile.ward_id ?? "all");
  const search = searchParams.search ?? undefined;

  const [{ members, total }, wards] = await Promise.all([
    fetchMembers({
      status: statusParam,
      ageGroup: ageParam,
      wardId: wardParam === "all" ? null : wardParam,
      search,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    }),
    fetchWardsForProfile(profile),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
        <p className="text-sm text-muted-foreground">
          Review stewardship assignments, update contact information, and log visits.
        </p>
      </div>
      <MembersFilters wards={wards} currentWardId={profile.ward_id} role={profile.role} />
      <MembersTable members={members as MemberRow[]} />
      <MembersPagination total={total} page={page} pageSize={PAGE_SIZE} />
    </div>
  );
}

