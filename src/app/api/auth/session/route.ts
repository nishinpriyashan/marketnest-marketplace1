import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { SESSION_COOKIE_NAME } from "@/lib/firebase/session-server";
import type { UserRole, UserStatus } from "@/constants/marketplace";

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      idToken?: string;
      displayName?: string;
      phone?: string;
    };

    if (!body.idToken) {
      return NextResponse.json(
        { error: "Missing Firebase ID token" },
        { status: 400 }
      );
    }

    const { auth, db } = getAdminServices();
    const decoded = await auth.verifyIdToken(body.idToken, true);
    const uid = decoded.uid;

    const userRef = db.collection("users").doc(uid);
    const userSnap = await userRef.get();

    let role: UserRole = (decoded.role as UserRole) || "customer";
    let status: UserStatus = "active";
    let displayName = body.displayName || decoded.name || "Customer";
    let phone: string | null = body.phone || null;

    if (!userSnap.exists) {
      // New user: always provision as "customer" — never trust client-supplied roles
      role = "customer";
      status = "active";
      await auth.setCustomUserClaims(uid, { role: "customer" });

      await userRef.set({
        uid,
        email: decoded.email || "",
        displayName,
        phone,
        photoURL: decoded.picture || null,
        role,
        status,
        emailVerified: Boolean(decoded.email_verified),
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        lastLoginAt: FieldValue.serverTimestamp(),
      });

      await db.collection("customers").doc(uid).set({
        uid,
        defaultAddressId: null,
        totalOrders: 0,
        completedOrders: 0,
        cancelledOrders: 0,
        totalSpent: 0,
        updatedAt: FieldValue.serverTimestamp(),
      });

      await db.collection("activityEvents").add({
        uid,
        customerName: displayName,
        eventType: "REGISTER",
        category: "AUTH",
        description: `${displayName} registered a new customer account`,
        productId: null,
        orderId: null,
        metadata: { provider: decoded.firebase?.sign_in_provider || "password" },
        createdAt: FieldValue.serverTimestamp(),
      });
    } else {
      const existing = userSnap.data()!;
      role = (existing.role as UserRole) || role;
      status = (existing.status as UserStatus) || "active";
      displayName = (existing.displayName as string) || displayName;
      phone = (existing.phone as string | null) ?? phone;

      if (decoded.role !== role) {
        await auth.setCustomUserClaims(uid, { role });
      }

      await userRef.update({
        emailVerified: Boolean(decoded.email_verified),
        lastLoginAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      await db.collection("activityEvents").add({
        uid,
        customerName: displayName,
        eventType: "LOGIN",
        category: "AUTH",
        description: `${displayName} signed in`,
        productId: null,
        orderId: null,
        metadata: {},
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    const sessionCookie = await auth.createSessionCookie(body.idToken, {
      expiresIn: FIVE_DAYS_MS,
    });

    const response = NextResponse.json({
      user: {
        uid,
        email: decoded.email || "",
        displayName,
        phone,
        photoURL: decoded.picture || null,
        role,
        status,
        emailVerified: Boolean(decoded.email_verified),
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: FIVE_DAYS_MS / 1000,
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("Session creation error:", err);
    return NextResponse.json(
      { error: "Failed to verify authentication session" },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}
