"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { cn } from "cn";
import {
  paymentCard,
  shippingMethods,
  type ShippingMethod,
} from "@/lib/catalog";
import {
  cartHasUnpriced,
  cartSubtotal,
  clearCart,
  getCartServerSnapshot,
  getCartSnapshot,
  subscribeCart,
} from "@/lib/cart";
import { formatPrice, normalizeDigits, toFaNumbers } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/logo-mark";

type Session = { user: { name: string } | null };

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-secondary/40 px-3 text-sm text-foreground outline-none transition-colors duration-200 ease-out placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25";

/*
  نهایی‌کردن خرید: اطلاعات گیرنده، نوع ارسال، کارت واریز و عکس فیش.
  مبلغ ارسال در همین صفحه به جمع محصول‌ها اضافه می‌شود.
*/
export default function CheckoutPage() {
  const id = useId();
  const items = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getCartServerSnapshot,
  );
  const subtitle = cartSubtotal(items);
  const hasUnpriced = cartHasUnpriced(items);

  const [session, setSession] = useState<Session | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [shipping, setShipping] = useState<ShippingMethod>("tipax");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const method = shippingMethods.find((item) => item.slug === shipping) ?? shippingMethods[0];
  const total = subtitle + method.cost;

  useEffect(() => {
    let cancelled = false;

    fetch("/api/auth/session")
      .then((response) => response.json())
      .then((data: Session) => {
        if (!cancelled) {
          setSession(data);
          setName((value) => value || data.user?.name || "");
        }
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

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("نام و نام خانوادگی گیرنده را بنویسید.");
      return;
    }

    if (normalizeDigits(phone).replace(/\D/g, "").length < 10) {
      setError("شماره‌ی تماس را کامل بنویسید.");
      return;
    }

    if (address.trim().length < 10) {
      setError("نشانی محل سکونت را کامل بنویسید.");
      return;
    }

    if (!/^\d{10}$/.test(normalizeDigits(postalCode).replace(/\D/g, ""))) {
      setError("کد پستی ۱۰ رقمی را بنویسید.");
      return;
    }

    if (!receipt) {
      setError("عکس فیش واریز را انتخاب کنید.");
      return;
    }

    setBusy(true);

    try {
      const form = new FormData();

      form.set(
        "payload",
        JSON.stringify({
          name,
          phone,
          address,
          postalCode,
          shipping,
          items: items.map((item) => ({
            slug: item.slug,
            color: item.color,
            quantity: item.quantity,
          })),
        }),
      );
      form.set("receipt", receipt);

      const response = await fetch("/api/orders", {
        method: "POST",
        body: form,
      });
      const data = await response.json();

      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "ثبت سفارش انجام نشد.");
        return;
      }

      clearCart();
      setDone(data.order?.code ?? "ثبت شد");
    } catch {
      setError("ارتباط برقرار نشد؛ دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
        <div className="glass-panel flex max-w-xl flex-col items-start gap-4 rounded-lg border border-border p-6 md:p-8">
          <LogoMark size={32} />
          <h1 className="font-display text-[28px] font-extrabold tracking-[-0.02em]">
            سفارش ثبت شد
          </h1>
          <p className="text-sm leading-[1.7] text-muted-foreground">
            کد سفارش: <span dir="ltr">{done}</span> — وضعیت «در حال بررسی» است.
            بعد از تأیید فیش، وضعیت به «تأیید شده» و بعد «ارسال شده» می‌رود.
          </p>
          <Button asChild size="lg" className="h-12 rounded-lg">
            <Link href="/account">دیدن سفارش‌های من</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
        <div className="glass-panel flex max-w-xl flex-col items-start gap-4 rounded-lg border border-border p-6 md:p-8">
          <p className="text-base">سبد خرید خالی است؛ اول محصول انتخاب کنید.</p>
          <Button asChild size="lg" className="h-12 rounded-lg">
            <Link href="/products">دیدن محصولات</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto w-full max-w-[1200px] px-6 py-24 text-sm text-muted-foreground">
        در حال بررسی حساب
      </div>
    );
  }

  if (!session.user) {
    return (
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
        <div className="glass-panel flex max-w-xl flex-col items-start gap-4 rounded-lg border border-border p-6 md:p-8">
          <p className="text-base">برای ثبت سفارش اول وارد حساب شوید.</p>
          <p className="text-sm leading-[1.7] text-muted-foreground">
            سبد خرید در همین مرورگر می‌ماند؛ بعد از ورود به همین صفحه برگردید.
          </p>
          <Button asChild size="lg" className="h-12 rounded-lg">
            <Link href="/login">ورود به حساب</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <header className="flex flex-col gap-4">
        <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
          سفارش
        </p>
        <h1 className="font-display text-[32px] font-extrabold tracking-[-0.02em] md:text-[44px] md:leading-[1.1]">
          نهایی‌کردن خرید
        </h1>
        <p className="max-w-2xl text-base leading-[1.7] text-muted-foreground">
          اطلاعات گیرنده، نشانی، نوع ارسال و فیش واریز را کامل کنید. سفارش با
          وضعیت «در حال بررسی» ثبت می‌شود تا فیش تأیید شود.
        </p>
      </header>

      <form
        onSubmit={submit}
        noValidate
        className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start"
      >
        <div className="flex flex-col gap-6">
          <section className="glass-panel flex flex-col gap-5 rounded-lg border border-border p-6 md:p-8">
            <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
              اطلاعات گیرنده
            </p>

            <div className="grid gap-2">
              <label htmlFor={`${id}-name`} className="text-sm text-muted-foreground">
                نام و نام خانوادگی
              </label>
              <input
                id={`${id}-name`}
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                placeholder="نام و نام خانوادگی"
                className={fieldClass}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor={`${id}-phone`} className="text-sm text-muted-foreground">
                  شماره‌ی تماس
                </label>
                <input
                  id={`${id}-phone`}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  placeholder="۰۹۱۹۷۶۵۸۳۸۹"
                  className={cn(fieldClass, "text-left")}
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor={`${id}-postal`} className="text-sm text-muted-foreground">
                  کد پستی
                </label>
                <input
                  id={`${id}-postal`}
                  value={postalCode}
                  onChange={(event) => setPostalCode(event.target.value)}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  dir="ltr"
                  placeholder="۱۰ رقم"
                  className={cn(fieldClass, "text-left")}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${id}-address`} className="text-sm text-muted-foreground">
                نشانی محل سکونت
              </label>
              <textarea
                id={`${id}-address`}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                rows={3}
                autoComplete="street-address"
                placeholder="شهر، محله، خیابان، پلاک و واحد"
                className={cn(fieldClass, "h-auto min-h-24 py-3 leading-[1.7]")}
              />
            </div>
          </section>

          <section className="glass-panel flex flex-col gap-4 rounded-lg border border-border p-6 md:p-8">
            <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
              نوع ارسال
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {shippingMethods.map((item) => {
                const active = item.slug === shipping;

                return (
                  <label
                    key={item.slug}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-lg border px-4 py-3 transition-colors duration-200 ease-out",
                      active
                        ? "border-primary/60 bg-secondary"
                        : "border-border hover:border-foreground/30",
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        value={item.slug}
                        checked={active}
                        onChange={() => setShipping(item.slug)}
                        className="size-4 accent-foreground"
                      />
                      <span className="text-sm">{item.label}</span>
                    </span>
                    <span className="ps-7 text-[13px] text-muted-foreground">
                      {item.note}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="glass-panel flex flex-col gap-4 rounded-lg border border-border p-6 md:p-8">
            <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
              کارت واریز
            </p>
            <p className="text-sm leading-[1.7] text-muted-foreground">
              مبلغ سفارش را به کارت زیر واریز کنید و عکس فیش را پایین همین صفحه
              بفرستید.
            </p>
            <div className="flex flex-col gap-1 rounded-lg border border-border bg-secondary/40 p-4">
              <p
                dir="ltr"
                className="w-fit font-mono text-[18px] tracking-[0.04em] text-primary"
              >
                {paymentCard.number}
              </p>
              <p className="text-sm text-muted-foreground">
                به نام {paymentCard.holder}
              </p>
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${id}-receipt`} className="text-sm text-muted-foreground">
                عکس فیش واریز
              </label>
              <input
                id={`${id}-receipt`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setReceipt(event.target.files?.[0] ?? null)}
                className="text-sm text-muted-foreground file:me-3 file:rounded-lg file:border file:border-border file:bg-secondary file:px-3 file:py-2 file:text-sm file:text-foreground"
              />
              <p className="text-[13px] text-muted-foreground">
                JPG، PNG یا WebP — کمتر از ۵ مگابایت. فیش کنار سفارش در پنل
                مدیریت دیده می‌شود.
              </p>
            </div>
          </section>
        </div>

        <aside className="glass-panel flex flex-col gap-4 rounded-lg border border-border p-6 lg:sticky lg:top-24">
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            سفارش‌های شما
          </p>

          <ul className="flex flex-col gap-3 border-b border-border pb-4">
            {items.map((item) => (
              <li
                key={`${item.slug}-${item.color ?? ""}`}
                className="flex items-center gap-3"
              >
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <LogoMark size={14} />
                    </span>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="truncate text-[13px]">{item.name}</p>
                  <p className="text-[12px] text-muted-foreground">
                    {item.color ? `${item.color} · ` : ""}
                    {toFaNumbers(item.quantity)} عدد
                  </p>
                </div>
                <span className="text-[13px] text-primary">
                  {item.price
                    ? formatPrice(item.price * item.quantity)
                    : "پس از تأیید"}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-muted-foreground">جمع محصول‌ها</span>
            <span>{hasUnpriced ? "پس از تأیید" : formatPrice(subtitle)}</span>
          </div>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-muted-foreground">هزینه‌ی {method.label}</span>
            <span>{method.cost ? formatPrice(method.cost) : "بدون هزینه"}</span>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-border pt-4">
            <span className="text-sm text-muted-foreground">مبلغ کل</span>
            <span className="font-display text-[19px] font-bold text-primary">
              {hasUnpriced ? "پس از تأیید" : formatPrice(total)}
            </span>
          </div>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            disabled={busy}
            className="h-12 w-full rounded-lg"
          >
            ثبت سفارش
          </Button>

          <p className="text-[13px] leading-[1.7] text-muted-foreground">
            مرجوعی نداریم. قیمت نهایی پس از تأیید فیش اعلام می‌شود.
          </p>
        </aside>
      </form>
    </div>
  );
}
