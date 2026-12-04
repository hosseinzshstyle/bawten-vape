import { NextResponse } from "next/server";
import { getSessionAccount } from "@/lib/auth";
import { getProducts } from "@/lib/products";
import {
  getMainImage,
  shippingMethods,
  type ShippingMethod,
} from "@/lib/catalog";
import { normalizeDigits } from "@/lib/format";
import {
  createOrder,
  getOrders,
  newOrderCode,
  newOrderId,
  saveReceipt,
  type Order,
  type OrderItem,
} from "@/lib/orders";

export async function GET() {
  const account = await getSessionAccount();

  if (!account) {
    return NextResponse.json(
      { error: "برای دیدن سفارش‌ها وارد حساب شوید." },
      { status: 401 },
    );
  }

  const orders = (await getOrders()).filter(
    (order) => order.accountId === account.id,
  );

  return NextResponse.json({
    orders: orders.map((order) => ({
      id: order.id,
      code: order.code,
      createdAt: order.createdAt,
      status: order.status,
      shipping: order.shipping,
      shippingCost: order.shippingCost,
      subtotal: order.subtotal,
      total: order.total,
      hasUnpriced: order.hasUnpriced,
      items: order.items,
    })),
  });
}

export async function POST(request: Request) {
  const account = await getSessionAccount();

  if (!account) {
    return NextResponse.json(
      { error: "برای ثبت سفارش وارد حساب شوید." },
      { status: 401 },
    );
  }

  const form = await request.formData().catch(() => null);

  if (!form) {
    return NextResponse.json({ error: "داده‌ی سفارش ناقص است." }, { status: 400 });
  }

  let data: Record<string, unknown>;

  try {
    data = JSON.parse(String(form.get("payload") ?? "")) as Record<
      string,
      unknown
    >;
  } catch {
    return NextResponse.json({ error: "داده‌ی سفارش ناقص است." }, { status: 400 });
  }

  const name = String(data.name ?? "").trim();
  const phone = normalizeDigits(String(data.phone ?? ""))
    .replace(/\D/g, "")
    .trim();
  const address = String(data.address ?? "").trim();
  const postalCode = normalizeDigits(String(data.postalCode ?? ""))
    .replace(/\D/g, "")
    .trim();
  const shipping = String(data.shipping ?? "") as ShippingMethod;
  const method = shippingMethods.find((item) => item.slug === shipping);

  if (name.length < 2) {
    return NextResponse.json({ error: "نام گیرنده را بنویسید." }, { status: 400 });
  }

  if (phone.length < 10) {
    return NextResponse.json(
      { error: "شماره‌ی تماس را کامل بنویسید." },
      { status: 400 },
    );
  }

  if (address.length < 10) {
    return NextResponse.json(
      { error: "نشانی محل سکونت را کامل بنویسید." },
      { status: 400 },
    );
  }

  if (!/^\d{10}$/.test(postalCode)) {
    return NextResponse.json(
      { error: "کد پستی باید ۱۰ رقم باشد." },
      { status: 400 },
    );
  }

  if (!method) {
    return NextResponse.json(
      { error: "نوع ارسال را انتخاب کنید." },
      { status: 400 },
    );
  }

  const receiptFile = form.get("receipt");

  if (!(receiptFile instanceof File)) {
    return NextResponse.json(
      { error: "عکس فیش واریز را بفرستید." },
      { status: 400 },
    );
  }

  const rawItems = Array.isArray(data.items) ? data.items : [];
  const products = await getProducts();
  const items: OrderItem[] = [];

  for (const raw of rawItems.slice(0, 20)) {
    if (!raw || typeof raw !== "object") {
      continue;
    }

    const entry = raw as Record<string, unknown>;
    const product = products.find(
      (item) => item.slug === String(entry.slug ?? ""),
    );

    if (!product) {
      continue;
    }

    const quantity = Math.min(99, Math.max(1, Number(entry.quantity) || 1));
    const color =
      typeof entry.color === "string" ? entry.color.trim().slice(0, 40) : "";

    items.push({
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      price: product.price,
      image: getMainImage(product),
      color: color || undefined,
      quantity,
    });
  }

  if (items.length === 0) {
    return NextResponse.json(
      { error: "سبد خرید خالی است؛ دوباره انتخاب کنید." },
      { status: 400 },
    );
  }

  // فیش فقط وقتی ذخیره می‌شود که بقیه‌ی سفارش معتبر باشد تا فایل بی‌صاحب نماند.
  const receipt = await saveReceipt(receiptFile);

  if (!receipt.name) {
    return NextResponse.json(
      { error: receipt.error ?? "ارسال فیش انجام نشد." },
      { status: 400 },
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + (item.price ?? 0) * item.quantity,
    0,
  );
  const hasUnpriced = items.some((item) => !item.price);

  const order: Order = {
    id: newOrderId(),
    code: newOrderCode(),
    createdAt: new Date().toISOString(),
    accountId: account.id,
    status: "pending",
    customer: { name, phone, address, postalCode },
    shipping: method.slug,
    shippingCost: method.cost,
    subtotal,
    total: subtotal + method.cost,
    hasUnpriced,
    items,
    receipt: receipt.name,
  };

  await createOrder(order);

  return NextResponse.json({
    order: {
      code: order.code,
      total: order.total,
      shippingCost: order.shippingCost,
      hasUnpriced,
      status: order.status,
    },
  });
}
