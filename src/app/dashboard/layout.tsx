import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DashboardAccess } from "@/components/dashboard-access";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardAccess><DashboardShell>{children}</DashboardShell></DashboardAccess>;
}
