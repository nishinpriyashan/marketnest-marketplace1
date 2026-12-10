import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { profileUpdateSchema } from "@/lib/validations/customer";

export async function PATCH(request: Request) {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile data" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  await db.collection("users").doc(user.uid).update({
    displayName: parsed.data.displayName,
    phone: parsed.data.phone,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({
    user: {
      ...user,
      displayName: parsed.data.displayName,
      phone: parsed.data.phone,
    },
  });
}
