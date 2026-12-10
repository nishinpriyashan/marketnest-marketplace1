"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { getFirebaseServices, isFirebaseConfigured } from "@/lib/firebase/client";
import { initFirebaseAppCheck } from "@/lib/firebase/app-check";
import type { UserProfile } from "@/types/marketplace";

interface AuthContextValue {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  firebaseReady: boolean;
  signInWithEmail: (email: string, password: string) => Promise<UserProfile>;
  registerWithEmail: (params: {
    displayName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<UserProfile>;
  signInWithGoogle: () => Promise<UserProfile>;
  sendResetEmail: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function syncServerSession(
  fbUser: FirebaseUser,
  extra?: { displayName?: string; phone?: string }
): Promise<UserProfile> {
  const idToken = await fbUser.getIdToken(true);
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idToken,
      displayName: extra?.displayName || fbUser.displayName || undefined,
      phone: extra?.phone,
    }),
  });

  if (!res.ok) {
    // Fallback profile if Admin SDK credentials aren't configured locally yet
    return {
      uid: fbUser.uid,
      email: fbUser.email || "",
      displayName: extra?.displayName || fbUser.displayName || "Customer",
      phone: extra?.phone || null,
      photoURL: fbUser.photoURL || null,
      role: "customer",
      status: "active",
      emailVerified: fbUser.emailVerified,
    };
  }

  const data = (await res.json()) as { user: UserProfile };
  return data.user;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const firebaseReady =
    isFirebaseConfigured() ||
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true";

  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(firebaseReady);

  useEffect(() => {
    if (!firebaseReady) {
      return;
    }

    initFirebaseAppCheck();
    const { auth } = getFirebaseServices();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const meRes = await fetch("/api/auth/me");
        if (meRes.ok) {
          const data = (await meRes.json()) as { user: UserProfile };
          setUser(data.user);
        } else {
          const profile = await syncServerSession(fbUser);
          setUser(profile);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, [firebaseReady]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const { auth } = getFirebaseServices();
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const profile = await syncServerSession(cred.user);
      setUser(profile);
      return profile;
    },
    []
  );

  const registerWithEmail = useCallback(
    async (params: {
      displayName: string;
      email: string;
      phone: string;
      password: string;
    }) => {
      const { auth } = getFirebaseServices();
      const cred = await createUserWithEmailAndPassword(
        auth,
        params.email,
        params.password
      );
      await updateProfile(cred.user, { displayName: params.displayName });
      await sendEmailVerification(cred.user).catch(() => {});
      const profile = await syncServerSession(cred.user, {
        displayName: params.displayName,
        phone: params.phone,
      });
      setUser(profile);
      return profile;
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    const { auth } = getFirebaseServices();
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    const profile = await syncServerSession(cred.user);
    setUser(profile);
    return profile;
  }, []);

  const sendResetEmail = useCallback(async (email: string) => {
    const { auth } = getFirebaseServices();
    await sendPasswordResetEmail(auth, email);
  }, []);

  const resendVerification = useCallback(async () => {
    const { auth } = getFirebaseServices();
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const signOut = useCallback(async () => {
    if (firebaseReady) {
      const { auth } = getFirebaseServices();
      await firebaseSignOut(auth);
    }
    await fetch("/api/auth/session", { method: "DELETE" });
    setUser(null);
    setFirebaseUser(null);
  }, [firebaseReady]);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        firebaseReady,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        sendResetEmail,
        resendVerification,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
