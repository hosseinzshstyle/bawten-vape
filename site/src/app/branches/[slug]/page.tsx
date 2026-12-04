import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { branches, getBranch, site, whatsappUrl } from "@/lib/site";
import { Button } from "@/components/ui/button";

// صفحه‌ی شعبه از نشانی ساخته می‌شود؛ این مسیر عمداً blocking است.
export const instant = false;

export function generateStaticParams() {
  return branches.map((branch) => ({ slug: branch.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/branches/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const branch = getBranch(slug);

  if (!branch) {
    // پیش از استریم لایه، وضعیت ۴۰۴ تعیین می‌شود.
    notFound();
  }

  return {
    title: `شعبه‌ی ${branch.city}`,
    description: `${branch.city} — ${branch.address}؛ ${site.hours}.`,
  };
}

export default async function BranchPage({ params }: PageProps<"/branches/[slug]">) {
  const { slug } = await params;
  const branch = getBranch(slug);

  if (!branch) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <Link
        href="/branches"
        className="text-[13px] text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
      >
        شعبه‌ها
      </Link>

      <header className="mt-8 flex flex-col gap-4">
        <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
          شعبه
        </p>
        <h1 className="font-display text-[36px] font-extrabold tracking-[-0.02em] md:text-[52px] md:leading-[1.05]">
          {branch.city}
        </h1>
        <p className="max-w-xl text-base leading-[1.7] text-muted-foreground">
          {branch.district} — {branch.address}
        </p>
      </header>

      <div className="mt-12 grid gap-6 md:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6 rounded-lg border border-border glass-panel p-6">
          <div className="grid gap-2">
            <p className="text-[13px] text-muted-foreground">ساعت کاری</p>
            <p className="text-base">{site.hours}</p>
          </div>
          <div className="grid gap-2 border-t border-border pt-6">
            <p className="text-[13px] text-muted-foreground">تماس این شعبه</p>
            <a
              href={`tel:+${branch.phoneIntl}`}
              dir="ltr"
              className="w-fit font-display text-[24px] font-bold transition-colors duration-200 ease-out hover:text-primary"
            >
              {branch.phone}
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
            <Button asChild size="lg" className="h-12 rounded-lg px-7">
              <a
                href={whatsappUrl(branch.phoneIntl)}
                target="_blank"
                rel="noopener noreferrer"
              >
                سفارش در واتساپ
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-lg border-border px-7"
            >
              <a href={branch.mapsUrl} target="_blank" rel="noopener noreferrer">
                مسیر در نقشه
              </a>
            </Button>
          </div>
        </div>

        <aside className="flex h-fit flex-col gap-4 rounded-lg border border-border glass-panel p-6">
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            سفارش و هماهنگی
          </p>
          <p className="text-sm leading-[1.7] text-muted-foreground">
            سفارش‌ها با وضعیت «در انتظار تأیید» ثبت می‌شوند و با شماره‌ی همین شعبه
            نهایی می‌گردند.
          </p>
          <Link
            href="/order"
            className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            فرم سفارش
          </Link>
          <a
            href={site.social.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            تلگرام <span dir="ltr">@{site.social.handle}</span>
          </a>
        </aside>
      </div>
    </div>
  );
}
