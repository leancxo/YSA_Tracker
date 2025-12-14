import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils/format";
import type { VisitRow } from "@/types/database";

interface VisitHistoryProps {
  visits: Array<
    VisitRow & {
      assigned?: { full_name: string | null } | null;
    }
  >;
}

export function VisitHistory({ visits }: VisitHistoryProps) {
  return (
    <Card className="border-none shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Visit history</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {visits.length === 0 ? (
          <p className="text-sm text-muted-foreground">No visits recorded yet.</p>
        ) : (
          visits.map((visit) => (
            <div key={visit.id} className="rounded-md border p-3 text-sm">
              <div className="flex items-center justify-between">
                <div className="font-medium">
                  {visit.visit_type ?? "Visit"} • {visit.assigned?.full_name ?? "Unassigned"}
                </div>
                {visit.outcome ? (
                  <Badge variant="outline" className="capitalize">
                    {visit.outcome}
                  </Badge>
                ) : null}
              </div>
              <p className="text-muted-foreground">
                Scheduled {formatDate(visit.scheduled_for)}
                {visit.completed_at ? <> • Completed {formatDate(visit.completed_at)}</> : null}
              </p>
              {visit.notes ? <p className="mt-2 text-muted-foreground">{visit.notes}</p> : null}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

