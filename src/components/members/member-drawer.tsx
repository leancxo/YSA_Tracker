import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatPhone } from "@/lib/utils/format";
import type { MemberRow } from "@/types/database";

type MemberSummary = Pick<
  MemberRow,
  | "id"
  | "first_name"
  | "last_name"
  | "status"
  | "age_group"
  | "last_contact_at"
  | "next_contact_due_at"
  | "phone"
  | "email"
  | "address_line1"
  | "address_line2"
  | "city"
  | "state"
  | "postal_code"
>;

interface MemberDrawerProps {
  member: MemberSummary | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MemberDrawer({ member, open, onOpenChange }: MemberDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full max-w-md overflow-y-auto">
        {member ? (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center justify-between gap-2">
                <span>
                  {member.first_name} {member.last_name}
                </span>
                <Badge variant="secondary">{member.status.replace("_", " ")}</Badge>
              </SheetTitle>
              <SheetDescription>
                Age group {member.age_group} • Last contact {formatDate(member.last_contact_at)}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-4 text-sm">
              <div>
                <p className="font-medium text-foreground">Contact</p>
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  <li>{formatPhone(member.phone)}</li>
                  <li>{member.email}</li>
                </ul>
              </div>
              {member.address_line1 ? (
                <div>
                  <p className="font-medium text-foreground">Address</p>
                  <p className="text-muted-foreground">
                    {member.address_line1}
                    {member.address_line2 ? <>, {member.address_line2}</> : null}
                    <br />
                    {member.city}, {member.state} {member.postal_code}
                  </p>
                </div>
              ) : null}
              <div>
                <p className="font-medium text-foreground">Next contact due</p>
                <p className="text-muted-foreground">{formatDate(member.next_contact_due_at)}</p>
              </div>
            </div>

            <SheetFooter className="mt-8 flex flex-col gap-2">
              <Button asChild>
                <a href={`/visits?member=${member.id}`}>Schedule visit</a>
              </Button>
              <Button asChild variant="outline">
                <a href={`/members/${member.id}`}>View member record</a>
              </Button>
            </SheetFooter>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Select a member to view details.
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

