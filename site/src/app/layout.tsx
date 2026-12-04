import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import "./globals.css";
import { AgeGate } from "@/components/age-gate";
import { SiteFooter } from "@/components/site-footer";
import { SmokeBackdrop } from "@/components/smoke-backdrop";
import { SiteHeader, SiteHeaderFallback } from "@/components/site-header";

const vazirmatn = localFont({
  src: "./fonts/vazirmatn.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
  display: "swap",
});

const estedad = localFont({
  src: "./fonts/estedad.woff2",
  variable: "--font-estedad",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "باطن ویپ — پاد سیستم، سالت، کویل و کارتریج",
    template: "%s · باطن ویپ",
  },
  description:
    "فروشگاه باطن ویپ؛ پاد سیستم، سالت نیکوتین، کویل و کارتریج در شیراز و اصفهان. هر روز از ۹ صبح تا ۱۲ شب.",
  applicationName: "باطن ویپ",
};

// پیش از رنگ‌آمیزی، وضعیت تأیید سن در همین نشست مرورگر خوانده می‌شود تا لایه‌ی
// ۱۸+ برای بازدیدکننده‌ی تأییدشده حتی یک لحظه هم دیده نشود.
const ageCheck = `try{if(sessionStorage.getItem("bawten:age-confirmed")==="1"){document.documentElement.dataset.age="ok"}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      // اسکریپت پایین عمداً پیش از hydration صفت data-age را می‌گذارد؛
      // بدون این، React خطای تطابق hydration می‌دهد و کلیک‌ها بی‌اثر می‌شوند.
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${estedad.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: ageCheck }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SmokeBackdrop />
        <AgeGate />
        <Suspense fallback={<SiteHeaderFallback />}>
          <SiteHeader />
        </Suspense>
        <main className="relative z-10 flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
