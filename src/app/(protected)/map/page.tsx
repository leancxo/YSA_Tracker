import { redirect } from "next/navigation";
import { fetchMembersForMap, fetchSessionProfile, fetchWardsForProfile } from "@/lib/supabase/queries";
import { MapView } from "@/components/map/map-view";

export default async function MapPage() {
  const { profile } = await fetchSessionProfile();
  if (!profile) {
    redirect("/auth/sign-in");
  }

  const wards = await fetchWardsForProfile(profile);
  const members = await fetchMembersForMap(profile.stake_id, profile.role === "stake_leader" ? null : profile.ward_id, undefined);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Member Map</h1>
        <p className="text-sm text-muted-foreground">
          Visualize stewardship assignments, filter by engagement status, and tap a pin for quick actions.
        </p>
      </div>
      <MapView wards={wards} members={members} initialWardId={profile.role === "stake_leader" ? null : profile.ward_id ?? undefined} />
    </div>
  );
}

