import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "ProgressPage" };

export default function TrainPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Train</h1>
      <EmptyState
        title="Planner and exercises are next"
        description="This screen is built in the next step."
      />
    </div>
  );
}