import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatStatus } from "@/lib/utils/format";
import type { MemberRow } from "@/types/database";

interface MembersTableProps {
  members: MemberRow[];
}

export function MembersTable({ members }: MembersTableProps) {
  if (!members.length) {
    return (
      <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
        No members match the current filters.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Last contact</TableHead>
          <TableHead>Next due</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map((member) => (
          <TableRow key={member.id}>
            <TableCell className="font-medium">
              {member.first_name} {member.last_name}
              <div className="text-xs text-muted-foreground">{member.age_group}</div>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              <div>{member.email}</div>
              <div>{member.phone}</div>
            </TableCell>
            <TableCell>
              <Badge variant="outline">{formatStatus(member.status)}</Badge>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">{formatDate(member.last_contact_at)}</TableCell>
            <TableCell className="text-sm text-muted-foreground">{formatDate(member.next_contact_due_at)}</TableCell>
            <TableCell className="text-right">
              <Link href={`/members/${member.id}`} className="text-sm font-medium text-primary hover:underline">
                View
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

