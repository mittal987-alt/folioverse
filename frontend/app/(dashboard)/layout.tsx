"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { RouteProviders } from "@/context/RouteProviders";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardGroupLayout({ children }: { children: ReactNode }) {
  return (
    <RouteProviders>
      <DashboardGroupContent>{children}</DashboardGroupContent>
    </RouteProviders>
  );
}

function DashboardGroupContent({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  if (loading || !isAuthenticated) {
    return <FullPageLoader label="Verifying authentication..." />;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}
