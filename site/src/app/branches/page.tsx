import type { Metadata } from "next";
import { branches } from "@/lib/site";
import { BranchCard } from "@/components/branch-card";

export const metadata: Metadata = {
  title: "شعبه‌ها",
  description:
    "شعبه‌های باطن ویپ در شیراز (صدرا) و اصفهان (بلوار پروین)؛ هر روز از ۹ صبح تا ۱۲ شب.",
};

export default function BranchesPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <header className="flex flex-col gap-4">
        <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
          شعبه‌ها
        </p>
        <h1 className="max-w-2xl font-display text-[32px] font-extrabold tracking-[-0.02em] md:text-[44px] md:leading-[1.1]">
          دو شعبه، یک ساعت کاری
        </h1>
        <p className="max-w-xl text-base leading-[1.7] text-muted-foreground">
          هر دو شعبه هر روز از ۹ صبح تا ۱۲ شب باز هستند. صفحه‌ی هر شعبه، آدرس،
          مسیر و شماره‌ی همان شعبه را دارد.
        </p>
      </header>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {branches.map((branch) => (
          <BranchCard key={branch.slug} branch={branch} />
        ))}
      </div>
    </div>
  );
}
