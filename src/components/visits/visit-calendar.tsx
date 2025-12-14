import { addDays, format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { VisitRow } from "@/types/database";

interface VisitCalendarProps {
  visits: Array<
    VisitRow & {
      member?: { id: string; first_name: string; last_name: string };
    }
  >;
}

export function VisitCalendar({ visits }: VisitCalendarProps) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index));

  const grouped = days.map((day) => ({
    day,
    items: visits.filter((visit) => {
      if (!visit.scheduled_for) return false;
      const scheduled = new Date(visit.scheduled_for);
      return (
        scheduled.getFullYear() === day.getFullYear() &&
        scheduled.getMonth() === day.getMonth() &&
        scheduled.getDate() === day.getDate()
      );
    }),
  }));

  return (
    <Card className="border-none shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Next 7 days</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {grouped.map(({ day, items }) => (
          <div key={day.toISOString()} className="rounded-md border p-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-medium">{format(day, "EEE, MMM d")}</span>
              <Badge variant="outline">{items.length} visits</Badge>
            </div>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              {items.length === 0 ? (
                <li className="text-xs">No visits planned.</li>
              ) : (
                items.map((visit) => (
                  <li key={visit.id} className="text-xs">
                    {visit.member?.first_name} {visit.member?.last_name} — {visit.visit_type ?? "Visit"}
                  </li>
                ))
              )}
            </ul>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

