"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  cartHasUnpriced,
  cartSubtotal,
  getCartServerSnapshot,
  getCartSnapshot,
  removeFromCart,
  setCartQuantity,
  subscribeCart,
} from "@/lib/cart";
import { formatPrice, toFaNumbers } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/logo-mark";

export default function CartPage() {
  const items = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getCartServerSnapshot,
  );
  const subtotal = cartSubtotal(items);
  const hasUnpriced = cartHasUnpriced(items);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <header className="flex flex-col gap-4">
        <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
          سبد خرید
        </p>
        <h1 className="font-display text-[32px] font-extrabold tracking-[-0.02em] md:text-[44px] md:leading-[1.1]">
          سبد خرید شما
        </h1>
        <p className="max-w-xl text-base leading-[1.7] text-muted-foreground">
          محصول‌ها و رنگ‌های انتخاب‌شده اینجاست. بعد از بررسی، سفارش را نهایی
          کنید تا نشانی و فیش واریز ثبت شود.
        </p>
      </header>

      <div className="mt-10">
        {items.length === 0 ? (
          <div className="glass-panel flex max-w-xl flex-col items-start gap-4 rounded-lg border border-border p-6 md:p-8">
            <p className="text-base">سبد خرید خالی است.</p>
            <p className="text-sm leading-[1.7] text-muted-foreground">
              از صفحه‌ی محصولات، محصول و رنگش را انتخاب کنید و به سبد اضافه کنید.
            </p>
            <Button asChild size="lg" className="h-12 rounded-lg">
              <Link href="/products">دیدن محصولات</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
            <ul className="flex flex-col gap-3">
              {items.map((item) => (
                <li
                  key={`${item.slug}-${item.color ?? ""}`}
                  className="glass-panel flex flex-wrap items-center gap-4 rounded-lg border border-border p-4 md:p-5"
                >
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <LogoMark size={18} />
                      </span>
                    )}
                  </div>

                  <div className="flex min-w-[140px] flex-1 flex-col gap-1">
                    <p dir="ltr" className="w-fit text-[13px] text-muted-foreground">
                      {item.brand}
                    </p>
                    <Link
                      href={`/products/${item.slug}`}
                      className="text-sm transition-colors duration-200 ease-out hover:text-primary"
                    >
                      {item.name}
                    </Link>
                    {item.color ? (
                      <p className="text-[13px] text-muted-foreground">
                        رنگ: {item.color}
                      </p>
                    ) : null}
                    <p className="text-[13px] text-primary">
                      {item.price ? formatPrice(item.price) : "قیمت پس از تأیید"}
                    </p>
                  </div>

                  <div className="flex items-center rounded-lg border border-border">
                    <button
                      type="button"
                      aria-label="کم کردن تعداد"
                      onClick={() =>
                        setCartQuantity(
                          item.slug,
                          item.color,
                          item.quantity - 1,
                        )
                      }
                      disabled={item.quantity <= 1}
                      className="h-10 w-10 text-lg text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-sm">
                      {toFaNumbers(item.quantity)}
                    </span>
                    <button
                      type="button"
                      aria-label="زیاد کردن تعداد"
                      onClick={() =>
                        setCartQuantity(
                          item.slug,
                          item.color,
                          item.quantity + 1,
                        )
                      }
                      className="h-10 w-10 text-lg text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.slug, item.color)}
                    className="text-[13px] text-muted-foreground transition-colors duration-200 ease-out hover:text-destructive"
                  >
                    حذف
                  </button>
                </li>
              ))}
            </ul>

            <aside className="glass-panel flex flex-col gap-4 rounded-lg border border-border p-6 lg:sticky lg:top-24">
              <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
                جمع سبد
              </p>
              <div className="flex items-baseline justify-between gap-3 border-b border-border pb-4">
                <span className="text-sm text-muted-foreground">جمع محصول‌ها</span>
                <span className="font-display text-[17px] font-bold text-primary">
                  {hasUnpriced ? "پس از تأیید" : formatPrice(subtotal)}
                </span>
              </div>
              <p className="text-[13px] leading-[1.7] text-muted-foreground">
                هزینه‌ی ارسال در صفحه‌ی نهایی‌کردن سفارش حساب می‌شود: تیپاکس
                بدون هزینه‌ی اضافه و پست ۲۵۰٬۰۰۰ تومان.
              </p>
              <Button asChild size="lg" className="h-12 w-full rounded-lg">
                <Link href="/checkout">نهایی‌کردن خرید</Link>
              </Button>
              <Link
                href="/products"
                className="text-center text-[13px] text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
              >
                ادامه‌ی خرید
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
