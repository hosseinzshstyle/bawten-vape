import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import {
  getHoverImage,
  getMainImage,
  stockLabel,
  type Product,
} from "@/lib/catalog";
import { LogoMark } from "@/components/logo-mark";

/*
  کارت محصول: عکس اصلی نشان داده می‌شود و با هاور، عکس هاور جای آن را می‌گیرد
  و کمی بزرگ می‌شود. هر دو عکس از ترتیب `images` محصول می‌آیند.
*/
export function ProductCard({ product }: { product: Product }) {
  const inStock = product.stock === "in-stock";
  const main = getMainImage(product);
  const hover = getHoverImage(product);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border glass-panel transition-colors duration-200 ease-out hover:border-primary/40"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
        {main ? (
          <>
            <Image
              src={main}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-200 ease-out group-hover:scale-105"
            />
            {hover ? (
              <Image
                src={hover}
                alt=""
                aria-hidden
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover opacity-0 transition-all duration-200 ease-out group-hover:scale-105 group-hover:opacity-100"
              />
            ) : null}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <LogoMark size={34} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-6">
        <p dir="ltr" className="w-fit text-[13px] text-muted-foreground">
          {product.brand}
        </p>
        <h3 className="text-[18px] font-semibold">{product.name}</h3>
        <p className="line-clamp-2 text-sm leading-[1.7] text-muted-foreground">
          {product.description}
        </p>
        <div className="mt-auto flex items-baseline justify-between gap-3 pt-4">
          <span className="font-display text-[17px] font-bold text-primary">
            {product.price ? formatPrice(product.price) : "قیمت پس از تأیید"}
          </span>
          <span className="text-[13px] text-muted-foreground">
            {stockLabel[inStock ? "in-stock" : "out-of-stock"]}
          </span>
        </div>
      </div>
    </Link>
  );
}
