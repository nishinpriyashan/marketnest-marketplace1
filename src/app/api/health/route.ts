import { NextResponse } from "next/server";
import { brandConfig } from "@/config/brand";
import { isFirebaseConfigured } from "@/lib/firebase/client";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    brand: brandConfig.name,
    currency: brandConfig.defaultCurrency,
    country: brandConfig.defaultCountry,
    firebaseConfigured: isFirebaseConfigured(),
    emulatorsEnabled: process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true",
    timestamp: new Date().toISOString(),
  });
}
