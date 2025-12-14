"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

const Separator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    decorative?: boolean;
  }
>(({ className, decorative = true, ...props }, ref) => (
  <div
    ref={ref}
    role={decorative ? "none" : "separator"}
    className={cn("shrink-0 border-b border-border", className)}
    {...props}
  />
));
Separator.displayName = "Separator";

export { Separator };

