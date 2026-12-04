import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory } from "@/lib/catalog";
import { getProducts } from "@/lib/products";
import { ProductDetail } from "@/components/product-detail";

/*
  صفحه‌ی محصول در زمان درخواست ساخته می‌شود؛ تا وقتی محصولی در پنل مدیریت
  ثبت نشود هر نشانی به ۴۰۴ می‌رسد.
*/
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getProducts()).find((item) => item.slug === slug);

  if (!product) {
    // پیش از استریم لایه، وضعیت ۴۰۴ تعیین می‌شود.
    notFound();
  }

  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = (await getProducts()).find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const category = getCategory(product.category);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <nav aria-label="مسیر صفحه" className="text-[13px] text-muted-foreground">
        <Link
          href="/products"
          className="transition-colors duration-200 ease-out hover:text-foreground"
        >
          محصولات
        </Link>
        {category ? (
          <>
            <span aria-hidden> / </span>
            <Link
              href={`/products?cat=${category.slug}`}
              className="transition-colors duration-200 ease-out hover:text-foreground"
            >
              {category.name}
            </Link>
          </>
        ) : null}
      </nav>

      <ProductDetail product={product} />
    </div>
  );
}
