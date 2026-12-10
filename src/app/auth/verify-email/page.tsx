"use client";

import Link from "next/link";
import { MailCheck } from "lucide-react";
import { useAuth } from "@/features/authentication/auth-context";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function VerifyEmailPage() {
  const { user, resendVerification } = useAuth();
  const { toast } = useToast();

  async function handleResend() {
    try {
      await resendVerification();
      toast({
        title: "Verification email sent",
        description: "Please check your inbox and spam folder.",
      });
    } catch {
      toast({
        title: "Unable to resend",
        description: "Please wait a moment and try again.",
        variant: "error",
      });
    }
  }

  return (
    <Card className="shadow-md text-center">
      <CardHeader>
        <MailCheck className="h-10 w-10 text-primary mx-auto mb-2" />
        <CardTitle className="text-xl">Verify your email</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-muted-foreground">
        <p>
          {user?.emailVerified
            ? "Your email address is verified!"
            : `We sent a verification link to ${user?.email || "your email"}. Verify your email to unlock full marketplace features.`}
        </p>
        <div className="flex flex-col gap-2">
          {!user?.emailVerified && (
            <Button variant="outline" onClick={handleResend}>
              Resend Verification Email
            </Button>
          )}
          <Link href="/">
            <Button className="w-full">Continue to Marketplace</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
