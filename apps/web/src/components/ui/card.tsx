import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export const Card = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <section className={cn("rounded-lg border border-border bg-background p-4 shadow-sm", className)} {...props} />
);
