import { NextResponse } from "next/server";
import { setupAdmin, startAdminSession } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const password = String(body?.password ?? "");

  if (password.length < 8) {
    return NextResponse.json({ error: "رمز مدیریت باید دست‌کم ۸ نویسه باشد." }, { status: 400 });
  }

  try {
    await setupAdmin(password);
    await startAdminSession();

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "تنظیم مدیریت انجام نشد.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
