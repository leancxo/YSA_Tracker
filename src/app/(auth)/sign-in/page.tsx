import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/auth/sign-in-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Sign In • YSA Connection",
};

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted px-4 py-12">
      <Card className="w-full max-w-md border-none shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-2xl font-semibold">Welcome back</CardTitle>
          <p className="text-sm text-muted-foreground">
            Sign in to coordinate visits and watch over your YSA stewardship.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <SignInForm />
          <div className="rounded-md bg-muted/60 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Seed accounts</p>
            <ul className="mt-2 space-y-1">
              <li>
                <Badge variant="secondary" className="mr-2">
                  Stake Leader
                </Badge>
                stake.leader@example.com / StakeLeader1!
              </li>
              <li>
                <Badge variant="secondary" className="mr-2">
                  Ward Leader
                </Badge>
                downtown.leader@example.com / WardLeader1!
              </li>
            </ul>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            Need access? Contact your Stake technology specialist or{" "}
            <Link href="mailto:notify@example.com" className="underline">
              platform admin
            </Link>
            .
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

