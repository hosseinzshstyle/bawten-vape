import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-6 px-6 py-24 md:py-32">
      <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
        ۴۰۴
      </p>
      <h1 className="font-display text-[32px] font-extrabold tracking-[-0.02em] md:text-[44px] md:leading-[1.1]">
        این صفحه پیدا نشد.
      </h1>
      <p className="max-w-md text-base leading-[1.7] text-muted-foreground">
        ممکن است محصول هنوز منتشر نشده باشد یا نشانی عوض شده باشد.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild size="lg" className="h-12 rounded-lg px-7">
          <Link href="/products">بازگشت به محصولات</Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="h-12 rounded-lg border-border px-7"
        >
          <Link href="/">صفحه‌ی اصلی</Link>
        </Button>
      </div>
    </div>
  );
}
