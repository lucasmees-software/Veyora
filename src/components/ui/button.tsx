import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "md" | "sm";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
};

const variants: Record<ButtonVariant, string> = {
  // Lime is a filled shape with navy text. On light backgrounds an inset ring
  // keeps its edge visible (lime on white has almost no contrast).
  primary:
    "bg-accent text-accent-foreground ring-1 ring-inset ring-foreground/20 hover:bg-accent-hover dark:ring-0",
  secondary:
    "border border-border bg-card text-foreground hover:bg-card-elevated",
  ghost: "text-foreground hover:bg-card-elevated",
  danger: "bg-danger text-background hover:opacity-90",
};

const sizes: Record<ButtonSize, string> = {
  md: "h-12 px-5 text-base",
  sm: "h-11 px-4 text-sm",
};

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin motion-reduce:animate-none"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="3"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex select-none items-center justify-center gap-2 rounded-control font-semibold",
        "transition-[background-color,opacity,transform] active:scale-[0.98]",
        "disabled:pointer-events-none disabled:opacity-50",
        sizes[size],
        variants[variant],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}