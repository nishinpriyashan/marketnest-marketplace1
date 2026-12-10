import { cookies } from "next/headers";
import { getAdminServices } from "@/lib/firebase/admin";
import type { UserRole, UserStatus } from "@/constants/marketplace";
import type { UserProfile } from "@/types/marketplace";

export const SESSION_COOKIE_NAME = "mn_session";

/**
 * Verifies the server session cookie and returns the authoritative UserProfile.
 * Returns null if unauthenticated or invalid.
 */
export async function getServerSessionUser(): Promise<UserProfile | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) return null;

    const { auth, db } = getAdminServices();
    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const userDoc = await db.collection("users").doc(decoded.uid).get();

    if (userDoc.exists) {
      const data = userDoc.data()!;
      return {
        uid: decoded.uid,
        email: (data.email as string) || decoded.email || "",
        displayName: (data.displayName as string) || decoded.name || "User",
        phone: (data.phone as string | null) ?? null,
        photoURL: (data.photoURL as string | null) ?? decoded.picture ?? null,
        role: ((decoded.role as UserRole) || (data.role as UserRole) || "customer"),
        status: ((data.status as UserStatus) || "active"),
        emailVerified: Boolean(decoded.email_verified ?? data.emailVerified),
      };
    }

    return {
      uid: decoded.uid,
      email: decoded.email || "",
      displayName: decoded.name || "User",
      phone: null,
      photoURL: decoded.picture || null,
      role: (decoded.role as UserRole) || "customer",
      status: "active",
      emailVerified: Boolean(decoded.email_verified),
    };
  } catch {
    return null;
  }
}
