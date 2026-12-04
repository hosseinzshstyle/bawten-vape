import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/catalog";
import { branches, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-border glass-panel">
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-4">
          <Image
            src="/logo.jpg"
            alt="باطن ویپ"
            width={640}
            height={640}
            className="h-24 w-24 mix-blend-lighten"
          />
          <p className="max-w-xs text-sm leading-[1.7] text-muted-foreground">
            {site.tagline}؛ در شیراز و اصفهان.
          </p>
          <p className="text-[13px] text-muted-foreground">{site.hours}</p>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            دسته‌ها
          </p>
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/products?cat=${category.slug}`}
              className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
            >
              {category.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            شعبه‌ها
          </p>
          {branches.map((branch) => (
            <Link
              key={branch.slug}
              href={`/branches/${branch.slug}`}
              className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
            >
              {branch.city}
            </Link>
          ))}
          <Link
            href="/order"
            className="mt-2 text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            ثبت سفارش
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            تماس
          </p>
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
          {/* شماره‌ی هر شعبه فقط در صفحه‌ی همان شعبه نمایش داده می‌شود. */}
          <Link
            href="/branches"
            className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            شماره و آدرس شعبه‌ها
          </Link>
          <Link
            href="/login"
            className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            ورود و حساب
          </Link>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-6 text-[13px] text-muted-foreground">
          <p>© ۱۴۰۵ باطن ویپ</p>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="transition-colors duration-200 ease-out hover:text-foreground"
            >
              ورود و حساب
            </Link>
            <Link
              href="/admin"
              className="transition-colors duration-200 ease-out hover:text-foreground"
            >
              مدیریت سایت
            </Link>
          </div>
          <p>قیمت‌ها فقط پس از تأیید نمایش داده می‌شوند.</p>
        </div>
      </div>
    </footer>
  );
}
