import { NextResponse } from "next/server";
import {
  createAccount,
  normalizeUsername,
  startUserSession,
  USERNAME_PATTERN,
} from "@/lib/auth";
import { normalizeDigits } from "@/lib/format";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const username = normalizeUsername(String(body?.username ?? ""));
  const phone = normalizeDigits(String(body?.phone ?? "")).replace(/\D/g, "");
  const password = String(body?.password ?? "");

  if (name.length < 3) {
    return NextResponse.json({ error: "نام را کامل بنویسید." }, { status: 400 });
  }

  if (phone.length < 10) {
    return NextResponse.json({ error: "شماره‌ی تماس را کامل بنویسید." }, { status: 400 });
  }

  if (!USERNAME_PATTERN.test(username)) {
    return NextResponse.json(
      { error: "ایدی باید ۳ تا ۳۲ نویسه و فقط حروف لاتین کوچک، عدد یا _ باشد." },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json({ error: "رمز عبور باید دست‌کم ۸ نویسه باشد." }, { status: 400 });
  }

  try {
    const account = await createAccount(name, username, phone, password);
    await startUserSession(account);

    return NextResponse.json({
      user: { name: account.name, username: account.username, phone: account.phone },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "ثبت‌نام انجام نشد.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
