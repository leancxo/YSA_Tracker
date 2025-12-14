import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import type { InteractionType } from "@/types";

interface LogInteractionFormProps {
  memberId: string;
  action: (formData: FormData) => Promise<void>;
}

const INTERACTION_TYPES: InteractionType[] = ["visit", "call", "text", "message", "note"];

export function LogInteractionForm({ memberId, action }: LogInteractionFormProps) {
  return (
    <form action={action} className="space-y-4 rounded-lg border bg-card p-4 shadow-sm">
      <input type="hidden" name="member_id" value={memberId} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="interaction_type">Interaction type</Label>
          <Select name="interaction_type" defaultValue="note">
            <SelectTrigger id="interaction_type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INTERACTION_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="occurred_at">Occurred at</Label>
          <Input id="occurred_at" name="occurred_at" type="datetime-local" />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="summary">Summary</Label>
        <Textarea
          id="summary"
          name="summary"
          placeholder="What was discussed? Include follow-up assignments and sentiments."
          required
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit">Log interaction</Button>
      </div>
    </form>
  );
}

