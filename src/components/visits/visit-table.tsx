import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils/format";
import type { VisitRow } from "@/types/database";

interface VisitTableProps {
  visits: Array<
    VisitRow & {
      member?: { id: string; first_name: string; last_name: string; ward_id: string };
      assignee?: { full_name: string | null } | null;
    }
  >;
}

export function VisitTable({ visits }: VisitTableProps) {
  return (
    <Card className="border-none shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Scheduled visits</CardTitle>
      </CardHeader>
      <CardContent>
        {visits.length === 0 ? (
          <p className="text-sm text-muted-foreground">No visits scheduled. Schedule ministering visits to stay within the 30-day cadence.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Assigned</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visits.map((visit) => (
                <TableRow key={visit.id}>
                  <TableCell className="font-medium">
                    <Link href={`/members/${visit.member?.id ?? ""}`} className="hover:underline">
                      {visit.member?.first_name} {visit.member?.last_name}
                    </Link>
                  </TableCell>
                  <TableCell>{formatDate(visit.scheduled_for)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{visit.assignee?.full_name ?? "Unassigned"}</TableCell>
                  <TableCell>
                    <Badge variant={visit.completed_at ? "secondary" : "outline"}>
                      {visit.completed_at ? "Completed" : visit.scheduled_for ? "Scheduled" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/visits?focus=${visit.id}`} className="text-sm font-medium text-primary hover:underline">
                      Review
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

