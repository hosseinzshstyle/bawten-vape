import type { Metadata } from "next";
import Link from "next/link";
import { branches, site } from "@/lib/site";
import { OrderForm } from "@/components/order-form";

export const metadata: Metadata = {
  title: "ثبت سفارش",
  description:
    "ثبت سفارش در باطن ویپ؛ پیام آماده در واتساپ یا تلگرام باز می‌شود و شعبه‌ی انتخاب‌شده سفارش را تأیید می‌کند.",
};

export default function OrderPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <header className="flex flex-col gap-4">
        <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
          سفارش
        </p>
        <h1 className="max-w-2xl font-display text-[32px] font-extrabold tracking-[-0.02em] md:text-[44px] md:leading-[1.1]">
          سفارش را از همین‌جا شروع کنید
        </h1>
        <p className="max-w-2xl text-base leading-[1.7] text-muted-foreground">
          فرم را پر کنید؛ پیام آماده در واتساپ یا تلگرام باز می‌شود و شعبه‌ی
          انتخاب‌شده سفارش را تأیید می‌کند. سفارش تا تأیید، در وضعیت «در انتظار
          تأیید» می‌ماند.
        </p>
      </header>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_360px]">
        <OrderForm />

        <aside className="flex h-fit flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-lg border border-border glass-panel p-6">
            <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
              تماس
            </p>
            <p className="text-sm text-muted-foreground">{site.hours}</p>
            {branches.map((branch) => (
              <div key={branch.slug} className="flex flex-col gap-1">
                <p className="text-sm">{branch.city}</p>
                <a
                  href={`tel:+${branch.phoneIntl}`}
                  dir="ltr"
                  className="w-fit text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
                >
                  {branch.phone}
                </a>
              </div>
            ))}
            <div className="flex flex-col gap-1 border-t border-border pt-4">
              <a
                href={site.social.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
              >
                تلگرام <span dir="ltr">@{site.social.handle}</span>
              </a>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
              >
                اینستاگرام <span dir="ltr">@{site.social.handle}</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-border glass-panel p-6">
            <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
              پیش از سفارش
            </p>
            <p className="text-sm leading-[1.7] text-muted-foreground">
              مرجوعی نداریم؛ مدل و مشخصات را با شعبه چک کنید.
            </p>
            <p className="text-sm leading-[1.7] text-muted-foreground">
              قیمت نهایی پس از تأیید شعبه اعلام می‌شود.
            </p>
            <p className="text-sm leading-[1.7] text-muted-foreground">
              هزینه و محدوده‌ی ارسال هنوز نهایی نشده است؛ در واتساپ اعلام می‌شود.
            </p>
            <Link
              href="/branches"
              className="mt-1 text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
            >
              دیدن شعبه‌ها
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
