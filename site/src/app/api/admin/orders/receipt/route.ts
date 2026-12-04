import { promises as fs } from "node:fs";
import { NextResponse } from "next/server";
import { getSessionAccount, isAdmin } from "@/lib/auth";
import { findOrder, receiptPath } from "@/lib/orders";

const types: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const order = id ? await findOrder(id) : undefined;

  if (!order) {
    return NextResponse.json({ error: "سفارش پیدا نشد." }, { status: 404 });
  }

  const account = await getSessionAccount();
  const admin = await isAdmin();

  if (!admin && order.accountId !== account?.id) {
    return NextResponse.json(
      { error: "دسترسی به این فیش لازم است." },
      { status: 401 },
    );
  }

  const filePath = receiptPath(order.receipt);

  if (!filePath) {
    return NextResponse.json({ error: "فیش ندارد." }, { status: 404 });
  }

  try {
    const file = await fs.readFile(filePath);
    const extension = filePath.split(".").pop()?.toLowerCase() ?? "";

    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": types[extension] ?? "application/octet-stream",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "فیش پیدا نشد." }, { status: 404 });
  }
}
