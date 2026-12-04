"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-secondary/40 px-3 text-sm text-foreground outline-none transition-colors duration-200 ease-out placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25";

export default function LoginPage() {
  const id = useId();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  // دکمه‌ی چشم: رمز پنهان است تا کاربر خودش بخواهد ببیند.
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "ورود انجام نشد.");
        return;
      }

      router.push("/account");
      router.refresh();
    } catch {
      setError("ارتباط برقرار نشد؛ دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <div className="max-w-[460px]">
        <header className="flex flex-col gap-4">
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            حساب کاربری
          </p>
          <h1 className="font-display text-[32px] font-extrabold tracking-[-0.02em] md:text-[44px] md:leading-[1.1]">
            ورود به حساب
          </h1>
          <p className="text-base leading-[1.7] text-muted-foreground">
            ایدی و رمز خود را بنویسید. نشست ورود در همین مرورگر ذخیره می‌شود و
            دفعه‌ی بعد لازم نیست دوباره وارد شوید.
          </p>
        </header>

        <form
          onSubmit={submit}
          noValidate
          className="glass-panel mt-8 flex flex-col gap-5 rounded-lg border border-border p-6 md:p-8"
        >
          <div className="grid gap-2">
            <label htmlFor={`${id}-id`} className="text-sm text-muted-foreground">
              ایدی (نام کاربری)
            </label>
            <input
              id={`${id}-id`}
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              autoComplete="username"
              dir="ltr"
              autoFocus
              placeholder="bawten_user"
              className={cn(fieldClass, "text-left")}
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor={`${id}-password`} className="text-sm text-muted-foreground">
              رمز عبور
            </label>
            <div className="relative">
              <input
                id={`${id}-password`}
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                className={cn(fieldClass, "pe-11")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "پنهان کردن رمز" : "دیدن رمز"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 end-0 flex w-11 items-center justify-center rounded-e-lg text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" disabled={busy} className="h-12 rounded-lg">
            ورود
          </Button>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-[13px] text-muted-foreground">
            <Link
              href="/signup"
              className="transition-colors duration-200 ease-out hover:text-foreground"
            >
              حساب ندارید؟ ثبت‌نام کنید
            </Link>
            <Link
              href="/admin"
              className="transition-colors duration-200 ease-out hover:text-foreground"
            >
              ورود مدیریت سایت
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
