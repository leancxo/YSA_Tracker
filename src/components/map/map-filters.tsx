import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AGE_GROUP_OPTIONS, MEMBER_STATUS_OPTIONS } from "@/lib/constants";
import type { MapFilters as MapFilterState } from "@/types";

interface WardOption {
  id: string;
  name: string;
}

interface MapFiltersProps {
  wards: WardOption[];
  filters: MapFilterState;
  onChange: (filters: MapFilterState) => void;
}

export function MapFilters({ wards, filters, onChange }: MapFiltersProps) {
  const update = (partial: Partial<MapFilterState>) => onChange({ ...filters, ...partial });

  return (
    <div className="grid gap-3 rounded-lg border bg-card p-4 text-sm shadow-sm md:grid-cols-2 xl:grid-cols-4">
      <div className="space-y-1">
        <Label htmlFor="wardSelect">Ward</Label>
        <Select
          value={
            wards.length > 1
              ? filters.wardId ?? "all"
              : filters.wardId ?? wards[0]?.id ?? "all"
          }
          onValueChange={(value) => update({ wardId: value === "all" ? null : value })}
        >
          <SelectTrigger id="wardSelect">
            <SelectValue placeholder="Ward" />
          </SelectTrigger>
          <SelectContent>
            {wards.length > 1 ? <SelectItem value="all">All wards</SelectItem> : null}
            {wards.map((ward) => (
              <SelectItem key={ward.id} value={ward.id}>
                {ward.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="statusSelect">Status</Label>
        <Select value={filters.status ?? "all"} onValueChange={(value) => update({ status: value as MapFilterState["status"] })}>
          <SelectTrigger id="statusSelect">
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
        <Label htmlFor="ageSelect">Age group</Label>
        <Select value={filters.ageGroup ?? "all"} onValueChange={(value) => update({ ageGroup: value as MapFilterState["ageGroup"] })}>
          <SelectTrigger id="ageSelect">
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
        <Label htmlFor="searchMembers">Search</Label>
        <Input
          id="searchMembers"
          placeholder="Search name or email"
          value={filters.search}
          onChange={(event) => update({ search: event.target.value })}
        />
      </div>
      <div className="md:col-span-2 xl:col-span-4 flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            onChange({
              wardId: wards.length > 1 ? null : wards[0]?.id ?? null,
              status: "all",
              ageGroup: "all",
              search: "",
            })
          }
        >
          Reset filters
        </Button>
      </div>
    </div>
  );
}

