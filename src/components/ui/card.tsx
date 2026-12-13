import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  padding?: "none" | "md" | "lg";
  tone?: "default" | "elevated";
};

const paddings = {
  none: "",
  md: "p-4",
  lg: "p-5",
} as const;

export function Card({
  padding = "md",
  tone = "default",
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card border border-border shadow-card",
        tone === "elevated" ? "bg-card-elevated" : "bg-card",
        paddings[padding],
        className,
      )}
      {...props}
    />
  );
}