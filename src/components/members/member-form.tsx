import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AGE_GROUP_OPTIONS, MEMBER_STATUS_OPTIONS } from "@/lib/constants";
import type { MemberRow } from "@/types/database";

interface MemberFormProps {
  member: MemberRow;
  wards: { id: string; name: string }[];
  canMoveWard: boolean;
  action: (formData: FormData) => Promise<void>;
}

export function MemberForm({ member, wards, canMoveWard, action }: MemberFormProps) {
  return (
    <form action={action} className="space-y-4 rounded-lg border bg-card p-4 shadow-sm">
      <input type="hidden" name="member_id" value={member.id} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="first_name">First name</Label>
          <Input id="first_name" name="first_name" defaultValue={member.first_name} required />
        </div>
        <div className="space-y-1">
          <Label htmlFor="last_name">Last name</Label>
          <Input id="last_name" name="last_name" defaultValue={member.last_name} required />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={member.email ?? ""} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={member.phone ?? ""} />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="address_line1">Address</Label>
        <Input id="address_line1" name="address_line1" defaultValue={member.address_line1 ?? ""} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" defaultValue={member.city ?? ""} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="state">State</Label>
          <Input id="state" name="state" defaultValue={member.state ?? ""} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="postal_code">Postal code</Label>
          <Input id="postal_code" name="postal_code" defaultValue={member.postal_code ?? ""} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={member.status}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MEMBER_STATUS_OPTIONS.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="age_group">Age group</Label>
          <Select name="age_group" defaultValue={member.age_group}>
            <SelectTrigger id="age_group">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AGE_GROUP_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="ward_id">Ward</Label>
          <Select name="ward_id" defaultValue={member.ward_id} disabled={!canMoveWard}>
            <SelectTrigger id="ward_id">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {wards.map((ward) => (
                <SelectItem key={ward.id} value={ward.id}>
                  {ward.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!canMoveWard ? <input type="hidden" name="ward_id" value={member.ward_id} /> : null}
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit">Save member</Button>
      </div>
    </form>
  );
}

