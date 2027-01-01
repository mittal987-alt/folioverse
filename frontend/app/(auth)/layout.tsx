"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { RouteProviders } from "@/context/RouteProviders";
import { useAuth } from "@/hooks/useAuth";

export default function AuthGroupLayout({ children }: { children: ReactNode }) {
  return (
    <RouteProviders>
      <AuthGroupContent>{children}</AuthGroupContent>
    </RouteProviders>
  );
}

function AuthGroupContent({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [loading, isAuthenticated, router]);

  if (loading || isAuthenticated) {
    return <FullPageLoader label="Checking session..." />;
  }

  return <>{children}</>;
}
