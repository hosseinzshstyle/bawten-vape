"use client";

import { useId, useState } from "react";
import { cn } from "cn";
import { branches, site, whatsappUrl } from "@/lib/site";
import { normalizeDigits } from "@/lib/format";
import { Button } from "@/components/ui/button";

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-secondary/40 px-3 text-sm text-foreground outline-none transition-colors duration-200 ease-out placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25";

export function OrderForm() {
  const id = useId();
  const [branchSlug, setBranchSlug] = useState(branches[0].slug);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [items, setItems] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const branch = branches.find((item) => item.slug === branchSlug) ?? branches[0];

  function buildMessage() {
    return [
      "سلام، سفارش از سایت باطن ویپ",
      `نام: ${name.trim()}`,
      `شماره‌ی تماس: ${normalizeDigits(phone.trim())}`,
      `شعبه: ${branch.city}`,
      "",
      "سفارش:",
      items.trim(),
      "",
      "وضعیت: در انتظار تأیید",
    ].join("\n");
  }

  function validate() {
    if (!name.trim()) {
      return "نام را بنویسید.";
    }

    const digits = normalizeDigits(phone).replace(/\D/g, "");

    if (digits.length < 10) {
      return "شماره‌ی تماس را کامل بنویسید.";
    }

    if (items.trim().length < 3) {
      return "مدل یا محصولی که می‌خواهید را بنویسید.";
    }

    return null;
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = validate();

    if (message) {
      setError(message);
      setSent(false);
      return;
    }

    setError(null);
    setSent(true);
    window.open(whatsappUrl(branch.phoneIntl, buildMessage()), "_blank", "noopener,noreferrer");
  }

  function onTelegram() {
    const message = validate();

    if (message) {
      setError(message);
      setSent(false);
      return;
    }

    setError(null);
    setSent(true);
    void navigator.clipboard?.writeText(buildMessage()).catch(() => undefined);
    window.open(site.social.telegram, "_blank", "noopener,noreferrer");
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-6 rounded-lg border border-border glass-panel p-6 md:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor={`${id}-name`} className="text-sm text-muted-foreground">
            نام
          </label>
          <input
            id={`${id}-name`}
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            placeholder="نام و نام خانوادگی"
            className={fieldClass}
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor={`${id}-phone`} className="text-sm text-muted-foreground">
            شماره‌ی تماس
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="۰۹۱۹۷۶۵۸۳۸۹"
            className={cn(fieldClass, "text-left")}
          />
        </div>
      </div>

      <fieldset>
        <legend className="text-sm text-muted-foreground">شعبه</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {branches.map((item) => {
            const active = item.slug === branchSlug;

            return (
              <label
                key={item.slug}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 transition-colors duration-200 ease-out",
                  active
                    ? "border-foreground/60 bg-secondary"
                    : "border-border hover:border-foreground/30",
                )}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="branch"
                    value={item.slug}
                    checked={active}
                    onChange={() => setBranchSlug(item.slug)}
                    className="size-4 accent-foreground"
                  />
                  <span className="text-sm">{item.city}</span>
                </span>
                <span dir="ltr" className="text-[13px] text-muted-foreground">
                  {item.phone}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-2">
        <label htmlFor={`${id}-items`} className="text-sm text-muted-foreground">
          سفارش
        </label>
        <textarea
          id={`${id}-items`}
          name="items"
          value={items}
          onChange={(event) => setItems(event.target.value)}
          rows={5}
          placeholder="مدل، رنگ و تعدادی که می‌خواهید؛ مثلاً پاد Uwell Caliburn G3 — دو عدد، رنگ مشکی"
          className={cn(fieldClass, "h-auto min-h-32 py-3 leading-[1.7]")}
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {sent && !error ? (
        <p className="text-sm text-muted-foreground">
          سفارش با وضعیت «در انتظار تأیید» باز شد؛ با همان شعبه نهایی کنید.
        </p>
      ) : null}

      <p className="text-[13px] leading-[1.7] text-muted-foreground">
        مرجوعی نداریم؛ پیش از سفارش، مدل و مشخصات را با شعبه هماهنگ کنید. قیمت
        نهایی پس از تأیید اعلام می‌شود.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" className="h-12 rounded-lg px-7">
          ارسال در واتساپ
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          onClick={onTelegram}
          className="h-12 rounded-lg border-border px-7"
        >
          ارسال در تلگرام
        </Button>
      </div>
    </form>
  );
}
