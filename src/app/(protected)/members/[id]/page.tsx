import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseActionClient } from "@/lib/supabase/server";
import { fetchMemberById, fetchMemberHistory, fetchSessionProfile, fetchWardsForProfile } from "@/lib/supabase/queries";
import { MemberCard } from "@/components/members/member-card";
import { MemberForm } from "@/components/members/member-form";
import { VisitScheduler } from "@/components/visits/visit-scheduler";
import { VisitHistory } from "@/components/visits/visit-history";
import { InteractionTimeline } from "@/components/members/interaction-timeline";
import { LogInteractionForm } from "@/components/members/log-interaction-form";
import { geocodeAddress } from "@/lib/geocoding";

interface MemberDetailPageProps {
  params: {
    id: string;
  };
}

async function updateMemberAction(formData: FormData) {
  "use server";
  const supabase = createServerSupabaseActionClient();
  const memberId = String(formData.get("member_id") ?? "");
  if (!memberId) return;

  const { data: existing } = await supabase
    .from("members")
    .select("ward_id, stake_id, address_line1, city, state, postal_code")
    .eq("id", memberId)
    .maybeSingle();

  const payload = {
    first_name: String(formData.get("first_name") ?? ""),
    last_name: String(formData.get("last_name") ?? ""),
    email: String(formData.get("email") ?? "") || null,
    phone: String(formData.get("phone") ?? "") || null,
    address_line1: String(formData.get("address_line1") ?? "") || null,
    city: String(formData.get("city") ?? "") || null,
    state: String(formData.get("state") ?? "") || null,
    postal_code: String(formData.get("postal_code") ?? "") || null,
    status: String(formData.get("status") ?? "active"),
    age_group: String(formData.get("age_group") ?? "18-24"),
    ward_id: String(formData.get("ward_id") ?? existing?.ward_id ?? ""),
  };

  const addressChanged =
    payload.address_line1 !== existing?.address_line1 ||
    payload.city !== existing?.city ||
    payload.state !== existing?.state ||
    payload.postal_code !== existing?.postal_code;

  if (payload.address_line1 && payload.city && payload.state && addressChanged) {
    try {
      const geo = await geocodeAddress(
        `${payload.address_line1}, ${payload.city}, ${payload.state} ${payload.postal_code ?? ""}`
      );
      if (geo) {
        Object.assign(payload, {
          latitude: geo.latitude,
          longitude: geo.longitude,
        });
      }
    } catch (error) {
      console.error("Geocoding failed", error);
    }
  }

  await supabase.from("members").update(payload).eq("id", memberId);

  await supabase.from("audit_log").insert({
    actor_id: (await supabase.auth.getUser()).data.user?.id ?? null,
    entity_type: "member",
    entity_id: memberId,
    action: "update",
    changed_fields: payload,
  });

  revalidatePath(`/members/${memberId}`);
  revalidatePath("/members");
}

async function scheduleVisitAction(formData: FormData) {
  "use server";
  const supabase = createServerSupabaseActionClient();
  const memberId = String(formData.get("member_id") ?? "");
  if (!memberId) return;

  const scheduled_for = String(formData.get("scheduled_for") ?? "");
  const assigned_to = String(formData.get("assigned_to") ?? "") || null;
  const visit_type = String(formData.get("visit_type") ?? "") || null;
  const notes = String(formData.get("notes") ?? "") || null;

  await supabase.from("visits").insert({
    member_id: memberId,
    scheduled_for: scheduled_for || null,
    assigned_to,
    visit_type,
    notes,
  });

  await supabase.from("members").update({ status: "visit_scheduled" }).eq("id", memberId);

  revalidatePath(`/members/${memberId}`);
  revalidatePath("/visits");
}

async function logInteractionAction(formData: FormData) {
  "use server";
  const supabase = createServerSupabaseActionClient();
  const memberId = String(formData.get("member_id") ?? "");
  if (!memberId) return;

  const interaction_type = String(formData.get("interaction_type") ?? "note");
  const summary = String(formData.get("summary") ?? "");
  const occurred_at = String(formData.get("occurred_at") ?? "") || null;
  const { data: userData } = await supabase.auth.getUser();

  await supabase.from("interactions").insert({
    member_id: memberId,
    interaction_type,
    summary,
    occurred_at,
    actor_id: userData.user?.id ?? null,
  });

  revalidatePath(`/members/${memberId}`);
}

export default async function MemberDetailPage({ params }: MemberDetailPageProps) {
  const { profile } = await fetchSessionProfile();
  if (!profile) {
    redirect("/auth/sign-in");
  }

  const member = await fetchMemberById(params.id);
  if (!member) {
    redirect("/members");
  }

  const [history, wards] = await Promise.all([
    fetchMemberHistory(member.id),
    fetchWardsForProfile(profile),
  ]);

  const canMoveWard = profile.role === "stake_leader";
  const leaders = [{ id: profile.id, full_name: profile.full_name }];

  return (
    <div className="space-y-6">
      <MemberCard member={member} />
      <MemberForm member={member} wards={wards} canMoveWard={canMoveWard} action={updateMemberAction} />
      <div className="grid gap-6 lg:grid-cols-2">
        <VisitScheduler memberId={member.id} leaders={leaders} action={scheduleVisitAction} />
        <LogInteractionForm memberId={member.id} action={logInteractionAction} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <VisitHistory visits={history.visits ?? []} />
        <InteractionTimeline interactions={history.interactions ?? []} />
      </div>
    </div>
  );
}

