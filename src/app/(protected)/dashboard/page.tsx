import { fetchDashboardData, fetchSessionProfile } from "@/lib/supabase/queries";
import { redirect } from "next/navigation";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { WardEngagementChart } from "@/components/charts/ward-engagement-chart";
import { VisitCompletionSummary } from "@/components/dashboard/visit-completion-summary";
import { NeedsAttentionList } from "@/components/dashboard/needs-attention-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MEMBER_STATUS_OPTIONS } from "@/lib/constants";

export default async function DashboardPage() {
  const { profile } = await fetchSessionProfile();
  if (!profile) {
    redirect("/auth/sign-in");
  }

  const scopeWard = profile.role === "stake_leader" ? null : profile.ward_id;
  const dashboard = await fetchDashboardData(profile.stake_id, scopeWard);

  const completion = dashboard.visitCompletion ?? {
    completed_this_month: 0,
    scheduled_this_month: 0,
    completion_rate_pct: 0,
  };

  const statusDisplay = MEMBER_STATUS_OPTIONS.map((option) => ({
    label: option.label,
    value: dashboard.statusCounts?.[option.value] ?? 0,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {profile.ward?.name ?? profile.stake?.name ?? "Dashboard"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Monitor engagement, visit progress, and members needing extra care.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Members in stewardship"
          value={dashboard.memberTotal}
          helper="Includes current assignments within your scope."
        />
        <KpiCard
          title="Needs visit"
          value={dashboard.needingVisit}
          helper="Members beyond 60 days without contact."
          tone={dashboard.needingVisit > 0 ? "negative" : "default"}
        />
        <KpiCard
          title="Upcoming visits"
          value={dashboard.upcomingVisits}
          helper="Scheduled within the next 7 days."
        />
        <KpiCard
          title="Completion rate"
          value={`${completion.completion_rate_pct?.toFixed?.(1) ?? "0.0"}%`}
          helper="Completed visits this month."
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="border-none shadow-sm lg:col-span-2">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">Ward engagement (30 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <WardEngagementChart data={dashboard.engagement} />
          </CardContent>
        </Card>
        <VisitCompletionSummary
          scheduled={completion.scheduled_this_month ?? 0}
          completed={completion.completed_this_month ?? 0}
          rate={completion.completion_rate_pct ?? 0}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <NeedsAttentionList members={dashboard.needsList} />
        <Card className="border-none shadow-sm lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Status breakdown</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {statusDisplay.map((status) => (
              <div
                key={status.label}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{status.label}</Badge>
                </div>
                <span className="text-sm font-medium">{status.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

