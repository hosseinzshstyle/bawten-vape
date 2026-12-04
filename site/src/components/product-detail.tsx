"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cn } from "cn";
import {
  getGalleryImages,
  stockLabel,
  type Product,
} from "@/lib/catalog";
import { addToCart, type CartItem } from "@/lib/cart";
import { formatPrice, toFaNumbers } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/logo-mark";

/*
  صفحه‌ی محصول: اسلاید عکس‌ها، انتخاب رنگ، قیمت و افزودن به سبد خرید.
  ترتیب عکس‌ها را مدیر در پنل تعیین می‌کند: عکس اول اسلاید اول است.
*/
export function ProductDetail({ product }: { product: Product }) {
  const slides = getGalleryImages(product);
  const colors = product.colors ?? [];
  const inStock = product.stock === "in-stock";
  const [active, setActive] = useState(0);
  const [color, setColor] = useState(colors[0]?.name ?? "");
  const [added, setAdded] = useState(false);

  const slide = slides[active];
  const multiple = slides.length > 1;

  function show(index: number) {
    setActive((index + slides.length) % slides.length);
  }

  function chooseColor(name: string) {
    setColor(name);
    setAdded(false);
  }

  function add() {
    const item: CartItem = {
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      price: product.price,
      image: slides[0],
      color: color || undefined,
      quantity: 1,
    };

    addToCart(item);
    setAdded(true);
  }

  return (
    <>
      <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-12">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-border bg-card">
            {slide ? (
              <Image
                src={slide}
                alt={product.name}
                fill
                priority
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                <LogoMark size={40} />
                <p className="text-[13px] text-muted-foreground">
                  عکس این محصول ثبت نشده است.
                </p>
              </div>
            )}

            {multiple ? (
              <>
                <button
                  type="button"
                  aria-label="عکس قبلی"
                  onClick={() => show(active - 1)}
                  className="absolute end-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg border border-border bg-background/80 text-foreground transition-colors duration-200 ease-out hover:border-primary/50"
                >
                  ›
                </button>
                <button
                  type="button"
                  aria-label="عکس بعدی"
                  onClick={() => show(active + 1)}
                  className="absolute start-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg border border-border bg-background/80 text-foreground transition-colors duration-200 ease-out hover:border-primary/50"
                >
                  ‹
                </button>
              </>
            ) : null}
          </div>

          {multiple ? (
            <div className="flex flex-wrap gap-2">
              {slides.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  aria-label={`عکس ${toFaNumbers(index + 1)}`}
                  aria-pressed={index === active}
                  onClick={() => show(index)}
                  className={cn(
                    "relative size-16 overflow-hidden rounded-lg border bg-secondary transition-colors duration-200 ease-out",
                    index === active
                      ? "border-primary/70"
                      : "border-border hover:border-foreground/40",
                  )}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col">
          <p dir="ltr" className="w-fit text-[13px] text-muted-foreground">
            {product.brand}
          </p>
          <h1 className="mt-3 font-display text-[32px] font-extrabold tracking-[-0.02em] md:text-[40px] md:leading-[1.1]">
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <p className="font-display text-[24px] font-bold">
              {product.price ? formatPrice(product.price) : "قیمت پس از تأیید"}
            </p>
            <p className="text-[13px] text-muted-foreground">
              {stockLabel[inStock ? "in-stock" : "out-of-stock"]}
            </p>
          </div>

          <p className="mt-5 text-base leading-[1.7] text-muted-foreground">
            {product.description}
          </p>

          {colors.length ? (
            <div className="mt-7 grid gap-3 border-t border-border pt-6">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-muted-foreground">انتخاب رنگ</span>
                <span className="text-[13px] text-foreground">{color}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {colors.map((item) => (
                  <button
                    key={`${item.name}-${item.hex}`}
                    type="button"
                    aria-label={`رنگ ${item.name}`}
                    aria-pressed={item.name === color}
                    onClick={() => chooseColor(item.name)}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors duration-200 ease-out",
                      item.name === color
                        ? "border-primary/70 bg-secondary text-foreground"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "size-5 rounded-full border",
                        item.name === color
                          ? "border-primary/70"
                          : "border-border",
                      )}
                      style={{ backgroundColor: item.hex }}
                    />
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-7 grid gap-3">
            {inStock ? (
              <Button
                type="button"
                size="lg"
                onClick={add}
                className="h-12 w-full rounded-lg"
              >
                افزودن به سبد خرید
              </Button>
            ) : (
              <Button size="lg" disabled className="h-12 w-full rounded-lg">
                ناموجود
              </Button>
            )}

            {added ? (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-lg border-border"
              >
                <Link href="/cart">به سبد خرید رفت؛ سفارش را نهایی کنید</Link>
              </Button>
            ) : null}
          </div>

          <p className="mt-4 text-[13px] leading-[1.7] text-muted-foreground">
            مرجوعی نداریم؛ پیش از سفارش، مدل و مشخصات را با شعبه چک کنید. قیمت
            نهایی پس از تأیید اعلام می‌شود.
          </p>

          {product.specs?.length ? (
            <div className="mt-8 border-t border-border pt-6">
              <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
                مشخصات محصول
              </p>
              <table className="mt-3 w-full border-collapse text-sm">
                <tbody>
                  {product.specs.map((spec) => (
                    <tr key={spec.label} className="border-b border-border">
                      <th
                        scope="row"
                        className="py-3 text-start font-normal text-muted-foreground"
                      >
                        {spec.label}
                      </th>
                      <td className="py-3 text-end">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
