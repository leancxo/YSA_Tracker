"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Map, Users2, ClipboardList, BarChart2, LayoutDashboard, LogOut } from "lucide-react";
import { useState } from "react";
import type { ProfileWithContext } from "@/lib/supabase/queries";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/map", label: "Map", icon: Map },
  { href: "/members", label: "Members", icon: Users2 },
  { href: "/visits", label: "Visits", icon: ClipboardList },
  { href: "/reports", label: "Reports", icon: BarChart2 },
] as const;

interface AppShellProps {
  profile: ProfileWithContext;
  children: React.ReactNode;
}

export function AppShell({ profile, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = getBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.push("/auth/sign-in");
  };

  const nav = (
    <nav className="flex flex-col gap-2 px-4 py-6">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground",
              isActive && "bg-muted text-foreground"
            )}
            onClick={() => setMobileOpen(false)}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div className="flex items-center justify-between gap-4 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open navigation</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[260px] p-0">
                <div className="border-b px-4 py-4">
                  <p className="text-lg font-semibold">YSA Connection</p>
                  <p className="text-sm text-muted-foreground">
                    {profile.full_name}
                    {profile.ward?.name ? ` • ${profile.ward.name}` : ""}
                  </p>
                </div>
                {nav}
              </SheetContent>
            </Sheet>
            <div>
              <p className="text-base font-semibold">YSA Connection</p>
              <p className="text-xs text-muted-foreground">
                Stewardship over {profile.ward?.name ?? profile.stake?.name ?? "Stake"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="uppercase">
              {profile.role.replace("_", " ")}
            </Badge>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 border-r lg:block">{nav}</aside>
        <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

