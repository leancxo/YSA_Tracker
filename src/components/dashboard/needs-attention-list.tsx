import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils/format";
import type { MemberRow } from "@/types/database";

interface NeedsAttentionListProps {
  members: MemberRow[];
}

export function NeedsAttentionList({ members }: NeedsAttentionListProps) {
  return (
    <Card className="border-none shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Needs visit</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">All members are within the stewardship cadence.</p>
        ) : (
          members.slice(0, 8).map((member) => (
            <div key={member.id} className="flex items-center justify-between">
              <div>
                <Link href={`/members/${member.id}`} className="text-sm font-medium hover:underline">
                  {member.first_name} {member.last_name}
                </Link>
                <p className="text-xs text-muted-foreground">
                  Last contact {formatDate(member.last_contact_at)}
                </p>
              </div>
              <Badge variant="outline" className="text-xs">
                {member.age_group}
              </Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

