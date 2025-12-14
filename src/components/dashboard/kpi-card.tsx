import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

interface KpiCardProps {
  title: string;
  value: string | number;
  helper?: string;
  trendLabel?: string;
  tone?: "default" | "positive" | "negative";
}

export function KpiCard({ title, value, helper, trendLabel, tone = "default" }: KpiCardProps) {
  return (
    <Card className="border-none shadow-sm">
      <CardHeader className="pb-2">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-3xl font-semibold">{value}</CardTitle>
      </CardHeader>
      {helper || trendLabel ? (
        <CardContent>
          {trendLabel ? (
            <p
              className={cn(
                "text-sm font-medium",
                tone === "positive" && "text-green-600 dark:text-green-500",
                tone === "negative" && "text-red-600 dark:text-red-500"
              )}
            >
              {trendLabel}
            </p>
          ) : null}
          {helper ? <p className="text-sm text-muted-foreground">{helper}</p> : null}
        </CardContent>
      ) : null}
    </Card>
  );
}

