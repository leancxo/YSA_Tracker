import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { fetchSessionProfile } from "@/lib/supabase/queries";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { session, profile } = await fetchSessionProfile();

  if (!session || !profile) {
    redirect("/auth/sign-in");
  }

  return <AppShell profile={profile}>{children}</AppShell>;
}

