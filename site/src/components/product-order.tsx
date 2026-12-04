"use client";

import { useState } from "react";
import { cn } from "cn";
import { branches, whatsappUrl } from "@/lib/site";
import { toFaNumbers } from "@/lib/format";
import { Button } from "@/components/ui/button";

export function ProductOrder({
  name,
  brand,
  inStock,
}: {
  name: string;
  brand: string;
  inStock: boolean;
}) {
  const [branchSlug, setBranchSlug] = useState(branches[0].slug);
  const [quantity, setQuantity] = useState(1);

  const branch = branches.find((item) => item.slug === branchSlug) ?? branches[0];

  const message = [
    "سلام، سفارش از سایت باطن ویپ",
    `محصول: ${name}`,
    `برند: ${brand}`,
    `تعداد: ${toFaNumbers(quantity)}`,
    `شعبه: ${branch.city}`,
    "وضعیت: در انتظار تأیید",
  ].join("\n");

  return (
    <div className="mt-8 grid gap-4">
      <div className="grid gap-2">
        <span className="text-sm text-muted-foreground">شعبه</span>
        <div className="grid grid-cols-2 gap-2">
          {branches.map((item) => (
            <button
              key={item.slug}
              type="button"
              aria-pressed={item.slug === branchSlug}
              onClick={() => setBranchSlug(item.slug)}
              className={cn(
                "h-11 rounded-lg border text-sm transition-colors duration-200 ease-out",
                item.slug === branchSlug
                  ? "border-foreground/60 bg-secondary text-foreground"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {item.city}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
        <span className="text-sm text-muted-foreground">تعداد</span>
        <div className="flex items-center rounded-lg border border-border">
          <button
            type="button"
            aria-label="کم کردن تعداد"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="h-11 w-11 text-lg text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            −
          </button>
          <span className="min-w-8 text-center text-sm">{toFaNumbers(quantity)}</span>
          <button
            type="button"
            aria-label="زیاد کردن تعداد"
            onClick={() => setQuantity((value) => value + 1)}
            className="h-11 w-11 text-lg text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            +
          </button>
        </div>
      </div>

      {inStock ? (
        <Button asChild size="lg" className="h-12 w-full rounded-lg">
          <a
            href={whatsappUrl(branch.phoneIntl, message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            سفارش در واتساپ
          </a>
        </Button>
      ) : (
        <Button size="lg" disabled className="h-12 w-full rounded-lg">
          ناموجود
        </Button>
      )}

      <p className="text-[13px] leading-[1.7] text-muted-foreground">
        سفارش با وضعیت «در انتظار تأیید» ثبت می‌شود و با شماره‌ی همان شعبه نهایی
        می‌گردد. مرجوعی نداریم؛ پیش از سفارش، مدل و مشخصات را چک کنید.
      </p>
    </div>
  );
}
