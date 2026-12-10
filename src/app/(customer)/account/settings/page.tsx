"use client";

import { useAuth } from "@/features/authentication/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AccountSettingsPage() {
  const { user, signOut } = useAuth();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div>
          <p className="font-medium">Account Role</p>
          <p className="text-xs text-muted-foreground capitalize">
            {user?.role || "customer"}
          </p>
        </div>
        <div>
          <p className="font-medium">Email Verification</p>
          <p className="text-xs text-muted-foreground">
            {user?.emailVerified ? "Verified" : "Not verified"}
          </p>
        </div>
        <Button variant="destructive" size="sm" onClick={() => signOut()}>
          Sign Out of All Sessions
        </Button>
      </CardContent>
    </Card>
  );
}
