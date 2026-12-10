import { NextResponse } from "next/server";
import { getServerSessionUser } from "@/lib/firebase/session-server";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}
