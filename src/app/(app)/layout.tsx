import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/bottom-nav";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh max-w-md">
      <main className="px-5 pt-[max(1.5rem,env(safe-area-inset-top))]">
        {children}
      </main>
      <p className="px-5 pb-28 pt-10 text-center text-xs text-muted">
        Sample data
      </p>
      <BottomNav />
    </div>
  );
}