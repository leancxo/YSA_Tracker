import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { VisitRow } from "@/types/database";

interface VisitSchedulerProps {
  memberId: string;
  leaders: { id: string; full_name: string }[];
  action: (formData: FormData) => Promise<void>;
}

export function VisitScheduler({ memberId, leaders, action }: VisitSchedulerProps) {
  return (
    <form action={action} className="space-y-4 rounded-lg border bg-card p-4 shadow-sm">
      <input type="hidden" name="member_id" value={memberId} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="scheduled_for">Scheduled for</Label>
          <Input id="scheduled_for" name="scheduled_for" type="date" required />
        </div>
        <div className="space-y-1">
          <Label htmlFor="assigned_to">Assigned to</Label>
          <Select name="assigned_to">
            <SelectTrigger id="assigned_to">
              <SelectValue placeholder="Select leader" />
            </SelectTrigger>
            <SelectContent>
              {leaders.map((leader) => (
                <SelectItem key={leader.id} value={leader.id}>
                  {leader.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="visit_type">Visit type</Label>
        <Input id="visit_type" name="visit_type" placeholder="Ministering visit" />
      </div>
      <div className="space-y-1">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" placeholder="Key objectives or follow-up items" />
      </div>
      <div className="flex justify-end">
        <Button type="submit">Schedule visit</Button>
      </div>
    </form>
  );
}

