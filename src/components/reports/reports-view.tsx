"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { downloadCSV } from "@/lib/utils/csv";
import { formatDate } from "@/lib/utils/format";

interface ReportsViewProps {
  wardEngagement: Array<{
    ward_id: string | null;
    ward_name: string | null;
    member_count: number | null;
    contacted_30d: number | null;
    engagement_score_pct: number | null;
  }>;
  needsVisit: Array<{
    id: string;
    first_name: string;
    last_name: string;
    ward_id: string;
    stake_id: string;
    status: string;
    last_contact_at: string | null;
  }>;
  moveStats: Array<{
    month: string | null;
    moved_count: number | null;
    active_count: number | null;
  }>;
}

export function ReportsView({ wardEngagement, needsVisit, moveStats }: ReportsViewProps) {
  return (
    <div className="space-y-6">
      <Card className="border-none shadow-sm">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base font-semibold">Ward engagement</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadCSV("ward-engagement.csv", wardEngagement)}
          >
            Export CSV
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ward</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Contacted (30d)</TableHead>
                <TableHead>Engagement</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wardEngagement.map((row) => (
                <TableRow key={row.ward_id ?? ""}>
                  <TableCell>{row.ward_name}</TableCell>
                  <TableCell>{row.member_count ?? 0}</TableCell>
                  <TableCell>{row.contacted_30d ?? 0}</TableCell>
                  <TableCell>{row.engagement_score_pct ?? 0}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base font-semibold">Members needing contact</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCSV(
                "members-needing-contact.csv",
                needsVisit.map((member) => ({
                  id: member.id,
                  name: `${member.first_name} ${member.last_name}`,
                  status: member.status,
                  last_contact_at: member.last_contact_at,
                }))
              )
            }
          >
            Export CSV
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last contact</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {needsVisit.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    {member.first_name} {member.last_name}
                  </TableCell>
                  <TableCell>{member.status}</TableCell>
                  <TableCell>{formatDate(member.last_contact_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base font-semibold">Move ins / move outs</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadCSV("move-ins-outs.csv", moveStats)}
          >
            Export CSV
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead>Moved</TableHead>
                <TableHead>Active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {moveStats.map((row) => (
                <TableRow key={row.month ?? ""}>
                  <TableCell>{row.month ? formatDate(row.month) : "Unknown"}</TableCell>
                  <TableCell>{row.moved_count ?? 0}</TableCell>
                  <TableCell>{row.active_count ?? 0}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

