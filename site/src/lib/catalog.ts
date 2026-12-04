/**
 * داده‌محور: افزودن محصول از پنل مدیریت انجام می‌شود و در `site/data/products.json`
 * ذخیره می‌گردد. دسته‌ها و برندها ثابت‌اند؛ دسته‌ی جدید با پرسیدن اضافه می‌شود.
 */

export type Category = {
  slug: string;
  name: string;
  description: string;
};

export const categories: Category[] = [
  {
    slug: "pod-systems",
    name: "پاد سیستم",
    description: "دستگاه کامل؛ برای شروع، بدون خرید جداگانه‌ی قطعه.",
  },
  {
    slug: "salt-nicotine",
    name: "سالت نیکوتین",
    description: "سالت نیکوتین برای پادهای سازگار با سالت.",
  },
  {
    slug: "coils",
    name: "کویل",
    description: "کویل و کویل‌هد یدکی برای دستگاه‌های پاد.",
  },
  {
    slug: "cartridges",
    name: "کارتریج و پاد یدکی",
    description: "کارتریج و پاد یدکی از برندهای مختلف.",
  },
];

export type StockStatus = "in-stock" | "out-of-stock";

export const stockLabel: Record<StockStatus, string> = {
  "in-stock": "موجود",
  "out-of-stock": "ناموجود",
};

export type Spec = {
  label: string;
  value: string;
};

export type ProductColor = {
  name: string;
  /** کد رنگ شش‌رقمی؛ مثل #C8A96A */
  hex: string;
};

export type Product = {
  slug: string;
  name: string;
  /** نام لاتین برند؛ در متن فارسی دست‌نخورده می‌ماند. */
  brand: string;
  /** slug دسته از `categories` */
  category: string;
  description: string;
  /** تومان — فقط قیمت تأییدشده؛ بدون مقدار یعنی «قیمت پس از تأیید» */
  price?: number;
  stock: StockStatus;
  /** مسیر عکس قدیمی؛ عکس اصلی حالا در `images` است. */
  image?: string;
  /**
   * همه‌ی عکس‌ها به ترتیب: اول عکس اصلی کارت، دوم عکس هاور،
   * بقیه اسلایدهای صفحه‌ی محصول. ترتیب را مدیر سایت تعیین می‌کند.
   */
  images?: string[];
  /** رنگ‌هایی که کاربر در صفحه‌ی محصول انتخاب می‌کند. */
  colors?: ProductColor[];
  specs?: Spec[];
};

/** عکس اصلی کارت محصول. */
export function getMainImage(product: Product): string | undefined {
  return product.images?.[0] ?? product.image;
}

/** عکس هاور کارت محصول. */
export function getHoverImage(product: Product): string | undefined {
  return product.images?.[1];
}

/** عکس‌های اسلاید صفحه‌ی محصول؛ اگر عکس قدیمی باشد همان یک عکس. */
export function getGalleryImages(product: Product): string[] {
  if (product.images?.length) {
    return product.images;
  }

  return product.image ? [product.image] : [];
}

export const brands = [
  "Uwell",
  "Oxva",
  "VGod",
  "Voopoo",
  "IVG",
  "Lost Vape",
  "VooSol",
] as const;

export function getCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}

export function countInCategory(list: Product[], slug: string): number {
  return list.filter((product) => product.category === slug).length;
}

export type OrderStatus = "pending" | "approved" | "shipped";

export const orderStatuses: OrderStatus[] = ["pending", "approved", "shipped"];

export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: "در حال بررسی",
  approved: "تأیید شده",
  shipped: "ارسال شده",
};

export type ShippingMethod = "tipax" | "post";

/** هزینه‌ی ارسال به تومان؛ تیپاکس بدون هزینه‌ی اضافه و پست ۲۵۰٬۰۰۰ تومان. */
export const shippingMethods: {
  slug: ShippingMethod;
  label: string;
  cost: number;
  note: string;
}[] = [
  { slug: "tipax", label: "تیپاکس", cost: 0, note: "بدون هزینه‌ی اضافه" },
  {
    slug: "post",
    label: "پست",
    cost: 250000,
    note: "۲۵۰٬۰۰۰ تومان به مبلغ کل اضافه می‌شود",
  },
];

/** کارت واریز؛ عدد با رقم لاتین است تا کاربر بتواند کپی کند. */
export const paymentCard = {
  number: "6219861985099448",
  holder: "حسین زارع شهر ابادی",
} as const;
