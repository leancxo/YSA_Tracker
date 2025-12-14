import { redirect } from "next/navigation";
import { fetchSessionProfile, fetchVisitsForScope } from "@/lib/supabase/queries";
import { VisitTable } from "@/components/visits/visit-table";
import { VisitCalendar } from "@/components/visits/visit-calendar";

export default async function VisitsPage() {
  const { profile } = await fetchSessionProfile();
  if (!profile) {
    redirect("/auth/sign-in");
  }

  const visits = await fetchVisitsForScope(profile);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Visits</h1>
        <p className="text-sm text-muted-foreground">
          Track scheduled visits, ensure assignments are covered, and celebrate completed ministering.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <VisitCalendar visits={visits} />
        <VisitTable visits={visits} />
      </div>
    </div>
  );
}

