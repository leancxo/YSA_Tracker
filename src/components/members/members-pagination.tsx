import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";

interface MembersPaginationProps {
  total: number;
  page: number;
  pageSize: number;
}

export function MembersPagination({ total, page, pageSize }: MembersPaginationProps) {
  const router = useRouter();
  const params = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const navigate = (nextPage: number) => {
    const search = new URLSearchParams(params);
    if (nextPage <= 1) {
      search.delete("page");
    } else {
      search.set("page", String(nextPage));
    }
    router.push(`/members?${search.toString()}`, { scroll: false });
  };

  return (
    <div className="flex items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm">
      <p className="text-muted-foreground">
        Page {page} of {totalPages} • {total} members
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => navigate(page - 1)}>
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => navigate(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

