import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/logo-mark";

export function CatalogEmpty({ withAction = true }: { withAction?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-lg border border-dashed border-border glass-panel px-6 py-16 text-center">
      <LogoMark size={36} />
      <p className="text-[18px] font-semibold">محصولات در حال آماده‌سازی است.</p>
      <p className="max-w-md text-sm leading-[1.7] text-muted-foreground">
        محصولات با عکس و قیمت تأییدشده اضافه می‌شوند. تا آن موقع می‌توانید سفارش را
        از صفحه‌ی سفارش ثبت کنید.
      </p>
      {withAction ? (
        <Button asChild variant="outline" className="rounded-lg border-border">
          <Link href="/order">ثبت سفارش</Link>
        </Button>
      ) : null}
    </div>
  );
}
