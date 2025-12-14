import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AGE_GROUP_OPTIONS, MEMBER_STATUS_OPTIONS } from "@/lib/constants";

interface MembersFiltersProps {
  wards: { id: string; name: string }[];
  currentWardId: string | null;
  role: "stake_leader" | "ward_leader" | "viewer";
}

export function MembersFilters({ wards, currentWardId, role }: MembersFiltersProps) {
  const router = useRouter();
  const params = useSearchParams();

  const wardOptions = useMemo(() => {
    if (role === "stake_leader") {
      return [{ id: "all", name: "All wards" }, ...wards];
    }
    return wards;
  }, [role, wards]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (!value || value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    router.push(`/members?${next.toString()}`, { scroll: false });
  };

  return (
    <div className="grid gap-4 rounded-lg border bg-card p-4 shadow-sm md:grid-cols-4">
      <div className="space-y-1">
        <Label htmlFor="members-ward">Ward</Label>
        <Select
          value={params.get("ward") ?? (currentWardId ?? "all")}
          onValueChange={(value) => updateParam("ward", value === "all" ? null : value)}
        >
          <SelectTrigger id="members-ward">
            <SelectValue placeholder="Ward" />
          </SelectTrigger>
          <SelectContent>
            {wardOptions.map((ward) => (
              <SelectItem key={ward.id} value={ward.id}>
                {ward.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="members-status">Status</Label>
        <Select value={params.get("status") ?? "all"} onValueChange={(value) => updateParam("status", value)}>
          <SelectTrigger id="members-status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {MEMBER_STATUS_OPTIONS.map((status) => (
              <SelectItem key={status.value} value={status.value}>
                {status.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="members-age">Age group</Label>
        <Select value={params.get("age") ?? "all"} onValueChange={(value) => updateParam("age", value)}>
          <SelectTrigger id="members-age">
            <SelectValue placeholder="Age group" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ages</SelectItem>
            {AGE_GROUP_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="members-search">Search</Label>
        <div className="flex gap-2">
          <Input
            id="members-search"
            placeholder="Search members"
            defaultValue={params.get("search") ?? ""}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                updateParam("search", (event.target as HTMLInputElement).value || null);
              }
            }}
          />
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => {
              const value = (document.getElementById("members-search") as HTMLInputElement | null)?.value ?? "";
              updateParam("search", value || null);
            }}
          >
            Apply
          </Button>
        </div>
      </div>
      <div className="md:col-span-4 flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const next = new URLSearchParams();
            router.push(`/members?${next.toString()}`, { scroll: false });
          }}
        >
          Reset filters
        </Button>
      </div>
    </div>
  );
}

