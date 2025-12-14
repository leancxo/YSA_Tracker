import { redirect } from "next/navigation";
import { fetchReports, fetchSessionProfile } from "@/lib/supabase/queries";
import { ReportsView } from "@/components/reports/reports-view";

export default async function ReportsPage() {
  const { profile } = await fetchSessionProfile();
  if (!profile) {
    redirect("/auth/sign-in");
  }

  const reports = await fetchReports(profile);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">
          Export stake and ward level insights for coordinating councils and ministering interviews.
        </p>
      </div>
      <ReportsView {...reports} />
    </div>
  );
}

