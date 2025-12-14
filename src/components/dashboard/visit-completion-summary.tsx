import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface VisitCompletionSummaryProps {
  scheduled: number;
  completed: number;
  rate: number;
}

export function VisitCompletionSummary({ scheduled, completed, rate }: VisitCompletionSummaryProps) {
  return (
    <Card className="border-none shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Visit completion this month</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Scheduled</span>
          <span className="font-medium">{scheduled}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Completed</span>
          <span className="font-medium">{completed}</span>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Completion rate</span>
            <span className="font-semibold">{rate.toFixed(1)}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-status-visit_scheduled"
              style={{ width: `${Math.min(rate, 100)}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

