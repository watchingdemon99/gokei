import type { InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export const Input = ({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={cn(
      "h-10 w-full rounded-md border border-border bg-background px-3 text-sm outline-none transition focus:border-primary",
      className
    )}
    {...props}
  />
);
