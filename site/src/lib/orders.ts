import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { dataDir, readJson, writeJson } from "@/lib/store";
import type { OrderStatus, ShippingMethod } from "@/lib/catalog";

export type OrderItem = {
  slug: string;
  name: string;
  brand: string;
  price?: number;
  image?: string;
  color?: string;
  quantity: number;
};

export type Order = {
  id: string;
  code: string;
  createdAt: string;
  accountId: string;
  status: OrderStatus;
  customer: {
    name: string;
    phone: string;
    address: string;
    postalCode: string;
  };
  shipping: ShippingMethod;
  shippingCost: number;
  subtotal: number;
  total: number;
  hasUnpriced: boolean;
  items: OrderItem[];
  /** نام فایل فیش در `site/data/receipts/`؛ این پوشه عمومی نیست. */
  receipt: string;
};

const FILE = "orders.json";

export const receiptsDir = path.join(dataDir, "receipts");

const receiptTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function getOrders(): Promise<Order[]> {
  const list = await readJson<Order[]>(FILE, []);

  return Array.isArray(list) ? list : [];
}

export async function saveOrders(list: Order[]) {
  await writeJson(FILE, list);
}

export function newOrderId(): string {
  return randomBytes(9).toString("hex");
}

/** کد کوتاه سفارش برای پیگیری در حساب کاربر. */
export function newOrderCode(): string {
  return `BW-${Date.now().toString(36).toUpperCase()}`;
}

export async function createOrder(order: Order): Promise<Order> {
  const list = await getOrders();

  list.unshift(order);
  await saveOrders(list);

  return order;
}

export async function setOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<boolean> {
  const list = await getOrders();
  const index = list.findIndex((order) => order.id === id);

  if (index < 0) {
    return false;
  }

  list[index] = { ...list[index], status };
  await saveOrders(list);

  return true;
}

export async function findOrder(id: string): Promise<Order | undefined> {
  return (await getOrders()).find((order) => order.id === id);
}

export async function saveReceipt(
  file: File,
): Promise<{ name?: string; error?: string }> {
  const extension = receiptTypes[file.type];

  if (!extension) {
    return { error: "فقط عکس JPG، PNG یا WebP از فیش بفرستید." };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { error: "حجم عکس فیش باید کمتر از ۵ مگابایت باشد." };
  }

  const fileName = `${Date.now()}-${randomBytes(6).toString("hex")}.${extension}`;

  await fs.mkdir(receiptsDir, { recursive: true });
  await fs.writeFile(
    path.join(receiptsDir, fileName),
    Buffer.from(await file.arrayBuffer()),
  );

  return { name: fileName };
}

/** مسیر امن فیش؛ نام فایل ذخیره‌شده است و از پوشه‌ی فیش‌ها بیرون نمی‌زند. */
export function receiptPath(name: string): string | null {
  const safe = path.basename(name);

  if (!safe || safe !== name) {
    return null;
  }

  return path.join(receiptsDir, safe);
}
