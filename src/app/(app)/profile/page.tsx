import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { ThemeSelector } from "@/components/ui/theme-selector";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Appearance</h2>
        <ThemeSelector />
      </Card>
    </div>
  );
}