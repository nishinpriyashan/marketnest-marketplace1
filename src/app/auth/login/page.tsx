"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { ROLE_HOME_PATHS } from "@/lib/permissions/rbac";
import { useAuth } from "@/features/authentication/auth-context";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const { signInWithEmail, signInWithGoogle, firebaseReady } = useAuth();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginInput) {
    setServerError(null);
    if (!firebaseReady) {
      setServerError(
        "Firebase credentials are not configured yet. Add your Firebase keys to .env.local or enable the Firebase Emulator Suite."
      );
      return;
    }
    try {
      const profile = await signInWithEmail(data.email, data.password);
      toast({ title: "Welcome back", description: profile.displayName });
      router.push(ROLE_HOME_PATHS[profile.role] || "/");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Invalid email or password"
      );
    }
  }

  async function handleGoogle() {
    setServerError(null);
    if (!firebaseReady) {
      setServerError(
        "Firebase credentials are not configured yet. Add your Firebase keys to .env.local or enable the Firebase Emulator Suite."
      );
      return;
    }
    try {
      const profile = await signInWithGoogle();
      toast({ title: "Signed in with Google", description: profile.displayName });
      router.push(ROLE_HOME_PATHS[profile.role] || "/");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Google sign-in failed"
      );
    }
  }

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-xl">Sign in to your account</CardTitle>
        <p className="text-xs text-muted-foreground">
          Access your orders, wishlist, seller store, or admin workspace.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {serverError && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-medium">Email</label>
            <Input type="email" placeholder="you@example.com" {...register("email")} />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Password</label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input type="password" placeholder="••••••••" {...register("password")} />
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Or</span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleGoogle}
        >
          Continue with Google
        </Button>

        <p className="text-center text-xs text-muted-foreground pt-2">
          New to MarketNest?{" "}
          <Link href="/auth/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
