import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

export async function POST() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
    }

    const secret = process.env.SOCIAL_AUTH_SECRET || process.env.BETTER_AUTH_SECRET;
    if (!secret) {
      return NextResponse.json({ message: "Server auth secret is not configured" }, { status: 500 });
    }

    const res = await fetch(`${API_BASE}/auth/social-sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: session.user.email,
        name: session.user.name || "User",
        photoURL: session.user.image || "",
        provider: "google",
        secret,
      }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return NextResponse.json(
        { message: data?.message || "Failed to sync social login" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Social sync failed";
    return NextResponse.json({ message }, { status: 500 });
  }
}
