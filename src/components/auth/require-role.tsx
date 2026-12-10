"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import type { UserRole } from "@/constants/marketplace";
import { hasRole } from "@/lib/permissions/rbac";
import { useAuth } from "@/features/authentication/auth-context";
import { Button } from "@/components/ui/button";

interface RequireRoleProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RequireRole({ allowedRoles, children }: RequireRoleProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-muted-foreground">
        Verifying your session...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!hasRole(user, allowedRoles)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <ShieldAlert className="h-12 w-12 text-destructive mx-auto" />
        <h1 className="text-xl font-bold">Access Restricted</h1>
        <p className="text-sm text-muted-foreground">
          Your account role ({user.role}) does not have permission to view this area.
        </p>
        <Link href="/">
          <Button>Return to Marketplace</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
