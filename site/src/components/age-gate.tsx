"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "bawten:age-confirmed";

/*
  پاسخ تأیید سن در همین نشست مرورگر (sessionStorage) نگه داشته می‌شود؛
  هر بازدید تازه یک‌بار پرسیده می‌شود و در همان نشست تکرار نمی‌شود.
  به‌جای setState در effect، از یک store کوچک استفاده می‌کنیم تا هم بدون خطای
  آب‌بندی‌شدن (hydration) خوانده شود و هم بعد از تأیید فوراً بازتاب کند.
*/
let listeners: Array<() => void> = [];

function subscribe(listener: () => void) {
  listeners.push(listener);

  return () => {
    listeners = listeners.filter((item) => item !== listener);
  };
}

function getConfirmed() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function AgeGate() {
  const confirmed = useSyncExternalStore(subscribe, getConfirmed, () => false);
  const [declined, setDeclined] = useState(false);

  if (confirmed) {
    return null;
  }

  function accept() {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // حالت خصوصی مرورگر؛ تأیید فقط برای همین نشست معتبر است.
    }

    document.documentElement.dataset.age = "ok";
    listeners.forEach((listener) => listener());
  }

  return (
    <div
      data-age-gate
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 px-6 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-gate-title"
        className="w-full max-w-md rounded-lg border border-border glass-panel p-8"
      >
        <Image
          src="/logo.jpg"
          alt=""
          width={640}
          height={640}
          className="mx-auto h-28 w-28 mix-blend-lighten"
        />

        {declined ? (
          <>
            <h2
              id="age-gate-title"
              className="mt-6 font-display text-[24px] font-extrabold tracking-[-0.02em]"
            >
              ورود ممکن نیست
            </h2>
            <p className="mt-3 text-sm leading-[1.7] text-muted-foreground">
              دسترسی به این سایت برای افراد زیر ۱۸ سال باز نیست. اگر اشتباه انتخاب
              کردید، صفحه را دوباره باز کنید.
            </p>
          </>
        ) : (
          <>
            <h2
              id="age-gate-title"
              className="mt-6 font-display text-[24px] font-extrabold tracking-[-0.02em]"
            >
              ۱۸ سال یا بیشتر؟
            </h2>
            <p className="mt-3 text-sm leading-[1.7] text-muted-foreground">
              این سایت محصولات ویپ عرضه می‌کند و برای افراد زیر ۱۸ سال مناسب نیست.
              برای دیدن محصولات تأیید کنید که ۱۸ سال یا بیشتر دارید.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Button
                type="button"
                size="lg"
                autoFocus
                onClick={accept}
                className="h-12 rounded-lg"
              >
                بله، ۱۸ سال یا بیشتر دارم
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={() => setDeclined(true)}
                className="h-12 rounded-lg border-border"
              >
                خیر، زیر ۱۸ سالمه
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
