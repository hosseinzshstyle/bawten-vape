"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-secondary/40 px-3 text-sm text-foreground outline-none transition-colors duration-200 ease-out placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25";

export default function SignupPage() {
  const id = useId();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, username, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "ثبت‌نام انجام نشد.");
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
            ساختن حساب
          </h1>
          <p className="text-base leading-[1.7] text-muted-foreground">
            ایدی خودتان را انتخاب کنید؛ با همان ایدی و رمز وارد می‌شوید. ثبت‌نام فقط
            با شماره‌ی تماس است و ایمیل لازم نیست.
          </p>
        </header>

        <form
          onSubmit={submit}
          noValidate
          className="glass-panel mt-8 flex flex-col gap-5 rounded-lg border border-border p-6 md:p-8"
        >
          <div className="grid gap-2">
            <label htmlFor={`${id}-name`} className="text-sm text-muted-foreground">
              نام و نام خانوادگی
            </label>
            <input
              id={`${id}-name`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              autoFocus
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
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="۰۹۰۱۸۴۳۰۵۲۷"
              className={cn(fieldClass, "text-left")}
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor={`${id}-id`} className="text-sm text-muted-foreground">
              ایدی (نام کاربری)
            </label>
            <input
              id={`${id}-id`}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              dir="ltr"
              placeholder="bawten_user"
              className={cn(fieldClass, "text-left")}
            />
            <p className="text-[13px] text-muted-foreground">
              حروف لاتین کوچک، عدد و _؛ ۳ تا ۳۲ نویسه. با همین ایدی وارد می‌شوید.
            </p>
          </div>

          <div className="grid gap-2">
            <label htmlFor={`${id}-password`} className="text-sm text-muted-foreground">
              رمز عبور
            </label>
            <input
              id={`${id}-password`}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              className={fieldClass}
            />
            <p className="text-[13px] text-muted-foreground">
              دست‌کم ۸ نویسه. رمز را جایی امن نگه دارید؛ بازیابی رمز هنوز فعال نیست.
            </p>
          </div>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" disabled={busy} className="h-12 rounded-lg">
            ساختن حساب
          </Button>

          <Link
            href="/login"
            className="border-t border-border pt-4 text-[13px] text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            حساب دارید؟ وارد شوید
          </Link>
        </form>
      </div>
    </div>
  );
}
