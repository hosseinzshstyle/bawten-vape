import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import { brands, categories } from "@/lib/catalog";
import { getProducts } from "@/lib/products";
import { CatalogEmpty } from "@/components/catalog-empty";
import { ProductCard } from "@/components/product-card";

export const metadata: Metadata = {
  title: "محصولات",
  description:
    "محصولات باطن ویپ: پاد سیستم، سالت نیکوتین، کویل و کارتریج. قیمت‌ها فقط پس از تأیید نمایش داده می‌شوند.",
};

// فیلتر دسته از نشانی خوانده می‌شود؛ این مسیر عمداً blocking است.
export const instant = false;

const chipClass = (active: boolean) =>
  cn(
    "rounded-lg border px-4 py-2 text-sm transition-colors duration-200 ease-out",
    active
      ? "border-foreground/50 bg-secondary text-foreground"
      : "border-border text-muted-foreground hover:text-foreground",
  );

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const params = await searchParams;
  const cat = typeof params.cat === "string" ? params.cat : null;
  const active = categories.find((category) => category.slug === cat) ?? null;
  const products = await getProducts();
  const list = active
    ? products.filter((product) => product.category === active.slug)
    : products;

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <header className="flex flex-col gap-4">
        <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
          محصولات
        </p>
        <h1 className="max-w-2xl font-display text-[32px] font-extrabold tracking-[-0.02em] md:text-[44px] md:leading-[1.1]">
          پاد، سالت، کویل و کارتریج
        </h1>
        <p className="max-w-xl text-base leading-[1.7] text-muted-foreground">
          {active
            ? active.description
            : "دسته را انتخاب کنید یا همه‌ی محصولات را ببینید. قیمت‌ها فقط پس از تأیید نمایش داده می‌شوند."}
        </p>
      </header>

      <div className="mt-10 flex flex-wrap gap-2">
        <Link href="/products" className={chipClass(active === null)}>
          همه
        </Link>
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/products?cat=${category.slug}`}
            className={chipClass(active?.slug === category.slug)}
          >
            {category.name}
          </Link>
        ))}
      </div>

      <div className="mt-10">
        {list.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : (
          <CatalogEmpty />
        )}
      </div>

      <section className="mt-16 border-t border-border pt-10">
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
    </div>
  );
}
