import { NextResponse } from "next/server";
import { authenticateAccount, startUserSession } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const identifier = String(
    body?.identifier ?? body?.username ?? body?.phone ?? "",
  ).trim();
  const password = String(body?.password ?? "");

  if (!identifier || !password) {
    return NextResponse.json(
      { error: "ایدی و رمز عبور را بنویسید." },
      { status: 400 },
    );
  }

  const account = await authenticateAccount(identifier, password);

  if (!account) {
    return NextResponse.json({ error: "ایدی یا رمز عبور درست نیست." }, { status: 401 });
  }

  await startUserSession(account);

  return NextResponse.json({
    user: { name: account.name, username: account.username ?? "", phone: account.phone },
  });
}
