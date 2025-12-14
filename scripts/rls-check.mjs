import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY before running this script.");
  process.exit(1);
}

const USERS = [
  {
    label: "Stake leader",
    email: "stake.leader@example.com",
    password: "StakeLeader1!",
  },
  {
    label: "Downtown ward leader",
    email: "downtown.leader@example.com",
    password: "WardLeader1!",
  },
  {
    label: "Valley viewer",
    email: "valley.viewer1@example.com",
    password: "WardViewer3!",
  },
];

async function run() {
  for (const user of USERS) {
    const client = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { data: session, error: signInError } = await client.auth.signInWithPassword({
      email: user.email,
      password: user.password,
    });

    if (signInError || !session.session) {
      console.error(`[${user.label}] Sign-in failed`, signInError?.message);
      continue;
    }

    const { data: members, error: memberError } = await client
      .from("members")
      .select("id, ward_id")
      .limit(2);

    const { data: updates } = await client
      .from("members")
      .update({ phone: "801-000-0000" })
      .eq("id", members?.[0]?.id ?? "")
      .select();

    await client
      .from("members")
      .update({ phone: "" })
      .eq("id", members?.[0]?.id ?? "");

    console.log(`[${user.label}] visible members: ${members?.length ?? 0}`, memberError ? "(read blocked)" : "");
    console.log(`[${user.label}] update allowed: ${updates && updates.length > 0}`);
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
