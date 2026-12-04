import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { orderStatuses, type OrderStatus } from "@/lib/catalog";
import { getOrders, setOrderStatus } from "@/lib/orders";

function unauthorized() {
  return NextResponse.json({ error: "دسترسی مدیریت لازم است." }, { status: 401 });
}

export async function GET() {
  if (!(await isAdmin())) {
    return unauthorized();
  }

  const orders = await getOrders();

  return NextResponse.json({
    orders: orders.map((order) => ({
      ...order,
      receiptUrl: order.receipt
        ? `/api/admin/orders/receipt?id=${order.id}`
        : null,
    })),
  });
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return unauthorized();
  }

  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "").trim();
  const status = String(body?.status ?? "") as OrderStatus;

  if (!id || !orderStatuses.includes(status)) {
    return NextResponse.json(
      { error: "سفارش یا وضعیت انتخاب‌شده درست نیست." },
      { status: 400 },
    );
  }

  const ok = await setOrderStatus(id, status);

  if (!ok) {
    return NextResponse.json({ error: "سفارش پیدا نشد." }, { status: 404 });
  }

  revalidatePath("/account");
  revalidatePath("/admin");

  return NextResponse.json({ ok: true });
}
