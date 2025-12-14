import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type MemberRow = {
  id: string;
  stake_id: string;
  ward_id: string;
  status: string;
  next_contact_due_at: string | null;
};

type LastContactRow = {
  member_id: string;
  last_contact_at: string | null;
};

type WardRow = {
  id: string;
  contact_cadence_days: number;
};

type VisitRow = {
  member_id: string;
  scheduled_for: string | null;
};

const MS_PER_DAY = 86400000;

export async function handler(_req: Request): Promise<Response> {
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!url || !key) {
      return new Response("Missing Supabase environment configuration", { status: 500 });
    }

    const supabase = createClient(url, key, {
      auth: { persistSession: false },
    });

    const [membersRes, lastContactRes, wardsRes, upcomingVisitsRes] = await Promise.all([
      supabase.from<MemberRow>("members").select("id, stake_id, ward_id, status, next_contact_due_at"),
      supabase.from<LastContactRow>("member_last_contact").select("member_id, last_contact_at"),
      supabase.from<WardRow>("wards").select("id, contact_cadence_days"),
      supabase
        .from<VisitRow>("visits")
        .select("member_id, scheduled_for")
        .is("completed_at", null)
        .gte("scheduled_for", new Date().toISOString().slice(0, 10)),
    ]);

    if (membersRes.error) throw membersRes.error;
    if (lastContactRes.error) throw lastContactRes.error;
    if (wardsRes.error) throw wardsRes.error;
    if (upcomingVisitsRes.error) throw upcomingVisitsRes.error;

    const members = membersRes.data ?? [];
    const lastContactMap = new Map<string, Date>();
    const wardCadenceMap = new Map<string, number>();
    const futureVisitMap = new Map<string, Date>();

    for (const lc of lastContactRes.data ?? []) {
      if (lc.last_contact_at) {
        lastContactMap.set(lc.member_id, new Date(lc.last_contact_at));
      }
    }

    for (const ward of wardsRes.data ?? []) {
      wardCadenceMap.set(ward.id, ward.contact_cadence_days ?? 30);
    }

    for (const visit of upcomingVisitsRes.data ?? []) {
      if (!visit.scheduled_for) continue;
      const visitDate = new Date(visit.scheduled_for);
      const existing = futureVisitMap.get(visit.member_id);
      if (!existing || visitDate < existing) {
        futureVisitMap.set(visit.member_id, visitDate);
      }
    }

    const today = new Date();
    const updates: Array<Promise<unknown>> = [];

    for (const member of members) {
      if (member.status === "moved" || member.status === "do_not_contact") {
        continue;
      }

      const lastContact = lastContactMap.get(member.id);
      const cadenceDays = wardCadenceMap.get(member.ward_id) ?? 30;
      const futureVisit = futureVisitMap.get(member.id);

      let daysSinceContact = Number.POSITIVE_INFINITY;
      if (lastContact) {
        daysSinceContact = Math.floor((today.getTime() - lastContact.getTime()) / MS_PER_DAY);
      }

      const nextContactDueAt = lastContact
        ? new Date(lastContact.getTime() + cadenceDays * MS_PER_DAY)
        : new Date(today.getTime() + cadenceDays * MS_PER_DAY);

      let nextStatus = member.status;
      if (futureVisit) {
        nextStatus = "visit_scheduled";
      } else if (!lastContact || daysSinceContact > 60) {
        nextStatus = "needs_visit";
      } else if (daysSinceContact >= 31) {
        nextStatus = "less_active";
      } else {
        nextStatus = "active";
      }

      const shouldUpdateStatus = nextStatus !== member.status;
      const shouldUpdateDueDate =
        !member.next_contact_due_at ||
        Math.abs(new Date(member.next_contact_due_at).getTime() - nextContactDueAt.getTime()) > MS_PER_DAY;

      if (!shouldUpdateStatus && !shouldUpdateDueDate) {
        continue;
      }

      updates.push(
        supabase
          .from("members")
          .update({
            status: nextStatus,
            next_contact_due_at: nextContactDueAt.toISOString().slice(0, 10),
            last_contact_at: lastContact ? lastContact.toISOString() : null,
          })
          .eq("id", member.id)
          .then(async ({ error }) => {
            if (error) throw error;

            if (shouldUpdateStatus) {
              await supabase.from("audit_log").insert({
                actor_id: null,
                entity_type: "member",
                entity_id: member.id,
                action: "update",
                changed_fields: {
                  status_from: member.status,
                  status_to: nextStatus,
                  reason: "daily_status_job",
                },
              });

              if (nextStatus === "needs_visit") {
                await supabase.from("leader_notifications").insert({
                  member_id: member.id,
                  stake_id: member.stake_id,
                  ward_id: member.ward_id,
                  notification_type: "status_change",
                  payload: {
                    status_from: member.status,
                    status_to: nextStatus,
                    triggered_at: today.toISOString(),
                  },
                });
              }
            }
          })
      );
    }

    await Promise.all(updates);

    return new Response(
      JSON.stringify({
        processed: members.length,
        updated: updates.length,
      }),
      {
        status: 200,
        headers: { "content-type": "application/json" },
      }
    );
  } catch (error) {
    console.error(error);
    return new Response(error instanceof Error ? error.message : "unknown error", { status: 500 });
  }
}

if (import.meta.main) {
  handler(new Request("http://localhost")).then((res) => {
    res.text().then((text) => console.log(res.status, text));
  });
}

