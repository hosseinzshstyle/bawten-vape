import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toFaNumbers } from "@/lib/format";
import { brands, categories, countInCategory } from "@/lib/catalog";
import { getProducts } from "@/lib/products";
import { branches } from "@/lib/site";
import { BranchCard } from "@/components/branch-card";
import { CatalogEmpty } from "@/components/catalog-empty";
import { ProductCard } from "@/components/product-card";

const facts = [
  "شیراز · اصفهان",
  "هر روز، ۹:۰۰ تا ۲۴:۰۰",
  "سفارش در واتساپ و تلگرام",
];

export default async function HomePage() {
  const products = await getProducts();

  return (
    <>
      <section className="border-b border-border">
        <div className="mx-auto w-full max-w-[1200px] px-6">
          <div className="flex flex-col gap-8 py-20 md:py-28">
            <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
              باطن ویپ — پاد سیستم و لوازم جانبی
            </p>
            <h1 className="max-w-3xl font-display text-[36px] leading-[1.15] font-extrabold tracking-[-0.02em] md:text-[56px] md:leading-[1.08]">
              پاد، سالت، کویل.
              <br />
              انتخابِ با اطمینان.
            </h1>
            <p className="max-w-xl text-base leading-[1.7] text-muted-foreground">
              از برندهایی که می‌شناسید؛ در دو شعبه، هر روز از ۹ صبح تا ۱۲ شب.
              قیمت‌ها فقط پس از تأیید نمایش داده می‌شوند.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-12 rounded-lg px-7">
                <Link href="/products">دیدن محصولات</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-lg border-border px-7"
              >
                <Link href="/branches">مسیر شعبه‌ها</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-border glass-panel">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center gap-x-10 gap-y-3 px-6 py-5 text-[13px] text-muted-foreground">
          {facts.map((fact) => (
            <p key={fact}>{fact}</p>
          ))}
        </div>
      </div>

      <section className="mx-auto w-full max-w-[1200px] px-6 py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
              دسته‌ها
            </p>
            <h2 className="mt-3 font-display text-[26px] font-bold tracking-[-0.02em] md:text-[32px]">
              چهار گروه، یک مسیر
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground"
          >
            همه‌ی محصولات
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const count = countInCategory(products, category.slug);

            return (
              <Link
                key={category.slug}
                href={`/products?cat=${category.slug}`}
                className="flex flex-col gap-3 rounded-lg border border-border glass-panel p-6 transition-colors duration-200 ease-out hover:border-primary/40"
              >
                <h3 className="text-[18px] font-semibold">{category.name}</h3>
                <p className="text-sm leading-[1.7] text-muted-foreground">
                  {category.description}
                </p>
                <p className="mt-auto pt-3 text-[13px] text-muted-foreground">
                  {count > 0 ? `${toFaNumbers(count)} محصول` : "به‌زودی"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border">
        <div className="mx-auto w-full max-w-[1200px] px-6 py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
                تازه‌ها
              </p>
              <h2 className="mt-3 font-display text-[26px] font-bold tracking-[-0.02em] md:text-[32px]">
                آنچه این روزها می‌رسد
              </h2>
            </div>
          </div>

          <div className="mt-10">
            {products.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.slice(0, 3).map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            ) : (
              <CatalogEmpty />
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-6 py-16">
        <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
          برندها
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {brands.map((brand) => (
            <span
              key={brand}
              dir="ltr"
              className="rounded-lg border border-border px-3 py-1.5 text-[13px] text-muted-foreground"
            >
              {brand}
            </span>
          ))}
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto w-full max-w-[1200px] px-6 py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
                شعبه‌ها
              </p>
              <h2 className="mt-3 font-display text-[26px] font-bold tracking-[-0.02em] md:text-[32px]">
                در شیراز و اصفهان
              </h2>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {branches.map((branch) => (
              <BranchCard key={branch.slug} branch={branch} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
