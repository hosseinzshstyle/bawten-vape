/**
 * سبد خرید در همین مرورگر (`localStorage`) می‌ماند؛ بدون ثبت سفارش.
 * صفحه‌های /cart و /checkout و نشانگر هدر از همین توابع می‌خوانند.
 */

export type CartItem = {
  slug: string;
  name: string;
  brand: string;
  price?: number;
  image?: string;
  color?: string;
  quantity: number;
};

const KEY = "bawten:cart";
const EVENT = "bawten:cart";
const EMPTY: CartItem[] = [];

let cache: CartItem[] = EMPTY;
let cachedRaw: string | null = null;

function parse(raw: string | null): CartItem[] {
  if (!raw) {
    return EMPTY;
  }

  try {
    const list: unknown = JSON.parse(raw);

    if (!Array.isArray(list)) {
      return EMPTY;
    }

    return list
      .map((item): CartItem | null => {
        if (!item || typeof item !== "object") {
          return null;
        }

        const data = item as Record<string, unknown>;
        const slug = String(data.slug ?? "").trim();
        const name = String(data.name ?? "").trim();

        if (!slug || !name) {
          return null;
        }

        const quantity = Math.min(99, Math.max(1, Number(data.quantity) || 1));
        const price = Number(data.price);

        return {
          slug,
          name,
          brand: String(data.brand ?? ""),
          price: Number.isFinite(price) && price > 0 ? price : undefined,
          image: typeof data.image === "string" ? data.image : undefined,
          color:
            typeof data.color === "string" && data.color.trim()
              ? data.color.trim()
              : undefined,
          quantity,
        };
      })
      .filter((item): item is CartItem => item !== null);
  } catch {
    return EMPTY;
  }
}

/** قالب فعلی سبد؛ پیش از خواندن دوباره از `localStorage` تازه می‌شود. */
export function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") {
    return EMPTY;
  }

  const raw = window.localStorage.getItem(KEY);

  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cache = parse(raw);
  }

  return cache;
}

/** پیش از hydrate شدن صفحه، سبد خالی است. */
export function getCartServerSnapshot(): CartItem[] {
  return EMPTY;
}

export function subscribeCart(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handler = () => {
    cachedRaw = null;
    listener();
  };

  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);

  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function writeCart(items: CartItem[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

export function addToCart(item: CartItem) {
  const items = getCartSnapshot();
  const index = items.findIndex(
    (current) =>
      current.slug === item.slug && (current.color ?? "") === (item.color ?? ""),
  );
  const next = items.map((current) => ({ ...current }));

  if (index >= 0) {
    next[index] = {
      ...next[index],
      quantity: Math.min(99, next[index].quantity + item.quantity),
    };
  } else {
    next.push({
      ...item,
      quantity: Math.min(99, Math.max(1, item.quantity)),
    });
  }

  writeCart(next);
}

export function setCartQuantity(
  slug: string,
  color: string | undefined,
  quantity: number,
) {
  const next = getCartSnapshot()
    .map((item) =>
      item.slug === slug && (item.color ?? "") === (color ?? "")
        ? { ...item, quantity: Math.min(99, Math.max(1, quantity)) }
        : item,
    )
    .filter((item) => item.quantity > 0);

  writeCart(next);
}

export function removeFromCart(slug: string, color: string | undefined) {
  writeCart(
    getCartSnapshot().filter(
      (item) =>
        !(item.slug === slug && (item.color ?? "") === (color ?? "")),
    ),
  );
}

export function clearCart() {
  writeCart(EMPTY);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce(
    (sum, item) => sum + (item.price ?? 0) * item.quantity,
    0,
  );
}

export function cartHasUnpriced(items: CartItem[]): boolean {
  return items.some((item) => !item.price);
}
