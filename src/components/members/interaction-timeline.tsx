import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils/format";

interface InteractionTimelineProps {
  interactions: Array<{
    id: string;
    interaction_type: string;
    summary: string | null;
    occurred_at: string | null;
    actor: { full_name: string } | null;
  }>;
}

export function InteractionTimeline({ interactions }: InteractionTimelineProps) {
  return (
    <Card className="border-none shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Interaction log</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {interactions.length === 0 ? (
          <p className="text-muted-foreground">No notes yet. Log a call, text, or message after each touchpoint.</p>
        ) : (
          interactions.map((interaction) => (
            <div key={interaction.id} className="rounded-md border p-3">
              <div className="flex items-center justify-between">
                <span className="font-medium capitalize">{interaction.interaction_type}</span>
                <span className="text-xs text-muted-foreground">{formatDate(interaction.occurred_at)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {interaction.actor?.full_name ?? "Unknown leader"}
              </p>
              {interaction.summary ? <p className="mt-2">{interaction.summary}</p> : null}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

