import type { Metadata } from "next";
import { DashboardView } from "@/features/dashboard/components/DashboardView";

export const metadata: Metadata = { title: "Visão geral" };

export default function DashboardPage() {
  return <DashboardView />;
}
