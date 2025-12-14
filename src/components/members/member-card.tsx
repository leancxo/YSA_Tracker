import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatPhone } from "@/lib/utils/format";
import type { MemberRow } from "@/types/database";

interface MemberCardProps {
  member: MemberRow;
}

export function MemberCard({ member }: MemberCardProps) {
  return (
    <Card className="border-none shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-2xl font-semibold">
            {member.first_name} {member.last_name}
          </CardTitle>
          <p className="text-sm text-muted-foreground">Age group {member.age_group}</p>
        </div>
        <Badge variant="secondary" className="uppercase">
          {member.status.replace("_", " ")}
        </Badge>
      </CardHeader>
      <CardContent className="grid gap-4 text-sm text-muted-foreground md:grid-cols-2">
        <div>
          <p className="font-medium text-foreground">Contact</p>
          <p>{member.email ?? "No email"}</p>
          <p>{formatPhone(member.phone) || "No phone"}</p>
        </div>
        {member.address_line1 ? (
          <div>
            <p className="font-medium text-foreground">Address</p>
            <p>
              {member.address_line1}
              {member.address_line2 ? <>, {member.address_line2}</> : null}
              <br />
              {member.city}, {member.state} {member.postal_code}
            </p>
          </div>
        ) : null}
        <div>
          <p className="font-medium text-foreground">Last contact</p>
          <p>{formatDate(member.last_contact_at)}</p>
        </div>
        <div>
          <p className="font-medium text-foreground">Next contact due</p>
          <p>{formatDate(member.next_contact_due_at)}</p>
        </div>
      </CardContent>
    </Card>
  );
}

