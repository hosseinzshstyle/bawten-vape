"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  orderStatusLabel,
  shippingMethods,
  type OrderStatus,
  type ShippingMethod,
} from "@/lib/catalog";
import { formatPrice, toFaNumbers } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/logo-mark";

type Session = { user: { name: string; username: string; phone: string } | null };

type OrderRow = {
  code: string;
  createdAt: string;
  status: OrderStatus;
  total: number;
  hasUnpriced: boolean;
  shipping: ShippingMethod;
  items: { name: string; color?: string; quantity: number }[];
};

const statusTone: Record<OrderStatus, string> = {
  pending: "border-border text-muted-foreground",
  approved: "border-primary/60 text-primary",
  shipped: "border-foreground/40 text-foreground",
};

export default function AccountPage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [orders, setOrders] = useState<OrderRow[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/auth/session")
      .then((response) => response.json())
      .then((data: Session) => {
        if (cancelled) {
          return;
        }

        setSession(data);

        if (!data.user) {
          return;
        }

        return fetch("/api/orders")
          .then((response) => response.json())
          .then((list) => {
            if (!cancelled && Array.isArray(list.orders)) {
              setOrders(list.orders as OrderRow[]);
            }
          });
      })
      .catch(() => {
        if (!cancelled) {
          setSession({ user: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <header className="flex flex-wrap items-center gap-4">
        <LogoMark size={36} />
        <div className="flex flex-col gap-1">
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            حساب کاربری
          </p>
          <h1 className="font-display text-[28px] font-extrabold tracking-[-0.02em] md:text-[36px]">
            حساب من
          </h1>
        </div>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        <div>
          {!session ? (
            <p className="text-sm text-muted-foreground">در حال بررسی حساب</p>
          ) : session.user ? (
            <div className="flex flex-col gap-6">
              <div className="glass-panel flex flex-col gap-5 rounded-lg border border-border p-6 md:p-8">
                <div className="flex flex-col gap-1 border-b border-border pb-4">
                  <p className="text-[13px] text-muted-foreground">نام</p>
                  <p className="text-base">{session.user.name}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-[13px] text-muted-foreground">ایدی</p>
                  <p dir="ltr" className="w-fit text-base">
                    {session.user.username}
                  </p>
                </div>
                <div className="flex flex-col gap-1 border-t border-border pt-4">
                  <p className="text-[13px] text-muted-foreground">
                    شماره‌ی تماس
                  </p>
                  <p dir="ltr" className="w-fit text-base">
                    {toFaNumbers(session.user.phone)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                  <Button asChild variant="outline" className="rounded-lg border-border">
                    <Link href="/products">دیدن محصولات</Link>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={logout}
                    className="rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    خروج از حساب
                  </Button>
                </div>
              </div>

              <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-[22px] font-bold tracking-[-0.02em]">
                    سفارش‌های من
                  </h2>
                  <Link
                    href="/cart"
                    className="text-[13px] text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
                  >
                    دیدن سبد خرید
                  </Link>
                </div>

                {orders === null ? (
                  <p className="text-sm text-muted-foreground">
                    در حال خواندن سفارش‌ها
                  </p>
                ) : orders.length === 0 ? (
                  <div className="glass-panel flex flex-col items-start gap-3 rounded-lg border border-border p-6">
                    <p className="text-sm text-muted-foreground">
                      هنوز سفارشی ثبت نکرده‌اید.
                    </p>
                    <Button asChild variant="outline" className="rounded-lg border-border">
                      <Link href="/products">شروع خرید</Link>
                    </Button>
                  </div>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {orders.map((order) => (
                      <li
                        key={order.code}
                        className="glass-panel flex flex-col gap-3 rounded-lg border border-border p-5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <p dir="ltr" className="text-sm text-foreground">
                            {order.code}
                          </p>
                          <span
                            className={`rounded-lg border px-2.5 py-1 text-[12px] ${statusTone[order.status]}`}
                          >
                            {orderStatusLabel[order.status]}
                          </span>
                        </div>

                        <p className="text-[13px] text-muted-foreground">
                          {toFaNumbers(
                            new Date(order.createdAt).toLocaleDateString("fa-IR"),
                          )}{" "}
                          ·{" "}
                          {
                            shippingMethods.find(
                              (method) => method.slug === order.shipping,
                            )?.label
                          }
                        </p>

                        <ul className="flex flex-col gap-1 border-t border-border pt-3 text-sm">
                          {order.items.map((item, index) => (
                            <li
                              key={`${item.name}-${index}`}
                              className="flex items-baseline justify-between gap-3"
                            >
                              <span className="text-muted-foreground">
                                {item.name}
                                {item.color ? ` · ${item.color}` : ""}
                              </span>
                              <span className="text-[13px]">
                                {toFaNumbers(item.quantity)} عدد
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
                          <span className="text-[13px] text-muted-foreground">
                            مبلغ کل با ارسال
                          </span>
                          <span className="font-display text-[16px] font-bold text-primary">
                            {order.hasUnpriced
                              ? "پس از تأیید"
                              : formatPrice(order.total)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          ) : (
            <div className="glass-panel flex max-w-xl flex-col items-start gap-4 rounded-lg border border-border p-6 md:p-8">
              <p className="text-base">هنوز وارد نشده‌اید.</p>
              <p className="text-sm leading-[1.7] text-muted-foreground">
                برای ثبت حساب و پیگیری سفارش‌ها، وارد شوید یا ثبت‌نام کنید.
              </p>
              <Button asChild size="lg" className="h-12 rounded-lg">
                <Link href="/login">ورود و ثبت‌نام</Link>
              </Button>
            </div>
          )}
        </div>

        <aside className="glass-panel flex flex-col gap-3 rounded-lg border border-border p-6">
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            وضعیت سفارش
          </p>
          <p className="text-sm leading-[1.7] text-muted-foreground">
            «در حال بررسی» یعنی فیش واریز هنوز تأیید نشده است. بعد از تأیید،
            وضعیت «تأیید شده» و بعد «ارسال شده» می‌شود.
          </p>
          <Link
            href="/checkout"
            className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            نهایی‌کردن خرید
          </Link>
        </aside>
      </div>
    </div>
  );
}
