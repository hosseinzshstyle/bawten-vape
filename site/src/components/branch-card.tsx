import Link from "next/link";
import { branches, site } from "@/lib/site";
import { Button } from "@/components/ui/button";

export function BranchCard({ branch }: { branch: (typeof branches)[number] }) {
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-border glass-panel p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[22px] font-semibold">{branch.city}</h3>
        <p className="text-[13px] text-muted-foreground">{branch.district}</p>
      </div>

      <p className="text-sm leading-[1.7] text-muted-foreground">{branch.address}</p>

      <div className="grid gap-1.5 text-sm">
        <p>
          <span className="text-muted-foreground">ساعت کاری: </span>
          {site.hours}
        </p>
        <p>
          <span className="text-muted-foreground">تماس: </span>
          <a
            href={`tel:+${branch.phoneIntl}`}
            dir="ltr"
            className="transition-colors duration-200 ease-out hover:text-foreground"
          >
            {branch.phone}
          </a>
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Button asChild variant="outline" className="rounded-lg border-border">
          <Link href={`/branches/${branch.slug}`}>صفحه‌ی شعبه</Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          className="rounded-lg text-muted-foreground hover:text-foreground"
        >
          <a href={branch.mapsUrl} target="_blank" rel="noopener noreferrer">
            مسیر در نقشه
          </a>
        </Button>
      </div>
    </article>
  );
}
