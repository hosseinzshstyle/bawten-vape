"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "cn";
import {
  cartCount,
  getCartServerSnapshot,
  getCartSnapshot,
  subscribeCart,
} from "@/lib/cart";
import { toFaNumbers } from "@/lib/format";
import { LogoMark } from "@/components/logo-mark";

const links = [
  { href: "/", label: "خانه" },
  { href: "/products", label: "محصولات" },
  { href: "/branches", label: "شعبه‌ها" },
  { href: "/order", label: "سفارش" },
];

/* مسیرهای حساب؛ برای برجسته‌کردن لینک «ورود / ثبت نام» در هدر */
const accountPaths = ["/login", "/signup", "/account"];

type SessionUser = { name: string } | null;

const navItemClass =
  "rounded-lg px-2 py-2 text-[12px] whitespace-nowrap transition-colors duration-200 ease-out sm:px-2.5 sm:text-[13px]";

function isActive(href: string, pathname: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

/*
  نشست با هر جابه‌جایی صفحه تازه خوانده می‌شود تا بعد از ورود یا خروج،
  برچسب حساب همان لحظه عوض شود. setState داخل then می‌نشیند تا قاعده‌ی
  react-hooks/set-state-in-effect نقض نشود.
*/
function useSessionUser(): SessionUser {
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/auth/session")
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) {
          setUser((data?.user as SessionUser) ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return user;
}

/** تعداد اقلام سبد خرید؛ با هر تغییر سبد تازه می‌شود. */
function useCartBadge(): number {
  const items = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getCartServerSnapshot,
  );

  return cartCount(items);
}

function HeaderBar({
  pathname = "",
  user = null,
}: {
  pathname?: string;
  user?: SessionUser;
}) {
  const accountActive = accountPaths.some((path) => pathname === path);
  const cartItems = useCartBadge();

  return (
    <header className="sticky top-0 z-40 border-b border-border glass-panel">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3"
          aria-label="باطن ویپ — خانه"
        >
          <LogoMark size={32} />
          <span className="hidden font-display text-[17px] font-extrabold sm:inline">
            باطن ویپ
          </span>
        </Link>

        <nav aria-label="منوی اصلی" className="flex items-center gap-0.5">
          {/* حساب بالای هدر؛ پیش از ورود «ورود / ثبت نام» و بعد از ورود نام کاربر */}
          <Link
            href={user ? "/account" : "/login"}
            aria-current={accountActive ? "page" : undefined}
            className={cn(
              navItemClass,
              "border text-foreground",
              accountActive
                ? "border-primary/60"
                : "border-border hover:border-primary/50",
            )}
          >
            <span className="inline-block max-w-[9rem] truncate align-bottom">
              {user ? user.name : "ورود / ثبت نام"}
            </span>
          </Link>

          {/* سبد خرید بعد از حساب؛ تعداد اقلام کنارش نشان داده می‌شود */}
          <Link
            href="/cart"
            aria-current={pathname === "/cart" ? "page" : undefined}
            className={cn(
              navItemClass,
              "flex items-center gap-1",
              pathname === "/cart"
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            سبد
            {cartItems > 0 ? (
              <span className="rounded-lg border border-border px-1.5 text-[11px] text-foreground">
                {toFaNumbers(cartItems)}
              </span>
            ) : null}
          </Link>

          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href, pathname) ? "page" : undefined}
              className={cn(
                navItemClass,
                (link.href === "/" || link.href === "/order") &&
                  "hidden min-[480px]:inline",
                isActive(link.href, pathname)
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

/** همان هدر، بدون وضعیت صفحه‌ی فعال؛ برای نمایش پیش از آماده‌شدن مسیر جاری. */
export function SiteHeaderFallback() {
  return <HeaderBar />;
}

export function SiteHeader() {
  const pathname = usePathname();
  const user = useSessionUser();

  return <HeaderBar pathname={pathname} user={user} />;
}
