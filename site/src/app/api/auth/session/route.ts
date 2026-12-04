import { NextResponse } from "next/server";
import { getSessionAccount } from "@/lib/auth";

export async function GET() {
  const account = await getSessionAccount();

  return NextResponse.json({
    user: account
      ? { name: account.name, username: account.username ?? "", phone: account.phone }
      : null,
  });
}
