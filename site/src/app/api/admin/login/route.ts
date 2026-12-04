import { NextResponse } from "next/server";
import { authenticateAdmin, isAdminConfigured, startAdminSession } from "@/lib/auth";

export async function POST(request: Request) {
  if (!(await isAdminConfigured())) {
    return NextResponse.json({ error: "ابتدا رمز مدیریت را تنظیم کنید." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const password = String(body?.password ?? "");

  if (!(await authenticateAdmin(password))) {
    return NextResponse.json({ error: "رمز مدیریت درست نیست." }, { status: 401 });
  }

  await startAdminSession();

  return NextResponse.json({ ok: true });
}
