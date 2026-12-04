import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  brands,
  categories,
  type Product,
  type ProductColor,
  type Spec,
  type StockStatus,
} from "@/lib/catalog";
import { isAdmin } from "@/lib/auth";
import { getProducts, removeProduct, saveProduct } from "@/lib/products";

function unauthorized() {
  return NextResponse.json({ error: "دسترسی مدیریت لازم است." }, { status: 401 });
}

function parseProduct(input: unknown): { product?: Product; error?: string } {
  if (!input || typeof input !== "object") {
    return { error: "داده‌ی محصول ناقص است." };
  }

  const data = input as Record<string, unknown>;
  const slug = String(data.slug ?? "").trim().toLowerCase();
  const name = String(data.name ?? "").trim();
  const brand = String(data.brand ?? "").trim();
  const category = String(data.category ?? "").trim();
  const description = String(data.description ?? "").trim();
  const stock = String(data.stock ?? "").trim() as StockStatus;
  const rawPrice = data.price;

  // عکس‌ها به ترتیب: اول اصلی، دوم هاور، بقیه اسلایدهای صفحه‌ی محصول.
  const images: string[] = Array.isArray(data.images)
    ? data.images
        .map((item) => String(item ?? "").trim())
        .filter((item) => item.startsWith("/product-images/"))
        .slice(0, 10)
    : [];

  const colors: ProductColor[] = Array.isArray(data.colors)
    ? data.colors
        .map((item): ProductColor | null => {
          if (!item || typeof item !== "object") {
            return null;
          }

          const color = item as Record<string, unknown>;
          const name = String(color.name ?? "").trim().slice(0, 40);
          const rawHex = String(color.hex ?? "").trim();
          const hex = rawHex.startsWith("#") ? rawHex : `#${rawHex}`;

          return name && /^#[0-9a-fA-F]{6}$/.test(hex)
            ? { name, hex: hex.toLowerCase() }
            : null;
        })
        .filter((item): item is ProductColor => item !== null)
        .slice(0, 12)
    : [];

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { error: "نشانی لاتین را درست بنویسید؛ مثل uwell-caliburn-g3." };
  }

  if (name.length < 2) {
    return { error: "نام محصول را بنویسید." };
  }

  if (!brands.includes(brand as (typeof brands)[number])) {
    return { error: "برند را از فهرست انتخاب کنید." };
  }

  if (!categories.some((item) => item.slug === category)) {
    return { error: "دسته را انتخاب کنید." };
  }

  if (description.length < 10) {
    return { error: "توضیح محصول را کامل بنویسید." };
  }

  if (stock !== "in-stock" && stock !== "out-of-stock") {
    return { error: "وضعیت موجودی را انتخاب کنید." };
  }

  let price: number | undefined;

  if (rawPrice !== undefined && rawPrice !== null && String(rawPrice).trim() !== "") {
    price = Number(rawPrice);

    if (!Number.isInteger(price) || price <= 0) {
      return { error: "قیمت باید عدد درست به تومان باشد." };
    }
  }

  const specs: Spec[] = Array.isArray(data.specs)
    ? data.specs
        .map((item): Spec | null => {
          if (!item || typeof item !== "object") {
            return null;
          }

          const spec = item as Record<string, unknown>;
          const label = String(spec.label ?? "").trim();
          const value = String(spec.value ?? "").trim();

          return label && value ? { label, value } : null;
        })
        .filter((item): item is Spec => item !== null)
        .slice(0, 12)
    : [];

  return {
    product: {
      slug,
      name,
      brand,
      category,
      description,
      price,
      stock,
      images,
      colors,
      specs,
    },
  };
}

export async function GET() {
  if (!(await isAdmin())) {
    return unauthorized();
  }

  return NextResponse.json({ products: await getProducts() });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return unauthorized();
  }

  const body = await request.json().catch(() => null);
  const result = parseProduct(body);

  if (!result.product) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const product = await saveProduct(result.product);
  revalidatePath("/", "layout");

  return NextResponse.json({ product });
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return unauthorized();
  }

  const slug = new URL(request.url).searchParams.get("slug") ?? "";

  if (!slug) {
    return NextResponse.json({ error: "محصول انتخاب نشده است." }, { status: 400 });
  }

  await removeProduct(slug);
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true });
}
