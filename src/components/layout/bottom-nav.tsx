"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6">
    {d}
  </svg>
);

const items = [
  { href: "/home", label: "Home", icon: icon(<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V11z" />) },
  { href: "/train", label: "Train", icon: icon(<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />) },
  { href: "/progress", label: "Progress", icon: icon(<path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />) },
  { href: "/profile", label: "Profile", icon: icon(<><circle cx="12" cy="7" r="4" /><path d="M20 21a8 8 0 0 0-16 0" /></>) },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {items.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium"
              >
                {active ? (
                  <span aria-hidden="true" className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />
                ) : null}
                <span className={cn(active ? "text-accent" : "text-muted")}>{item.icon}</span>
                <span className={active ? "text-foreground" : "text-muted"}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}