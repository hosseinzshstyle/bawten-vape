"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useState } from "react";
import {
  brands,
  categories,
  getGalleryImages,
  orderStatusLabel,
  orderStatuses,
  shippingMethods,
  stockLabel,
  type OrderStatus,
  type Product,
  type ProductColor,
  type ShippingMethod,
  type StockStatus,
} from "@/lib/catalog";
import { formatPrice, toFaNumbers } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/logo-mark";

type Mode = "loading" | "setup" | "login" | "ready";
type Tab = "products" | "orders";

type FormState = {
  slug: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  price: string;
  stock: StockStatus;
  specs: string;
  colors: string;
};

type OrderRow = {
  id: string;
  code: string;
  createdAt: string;
  status: OrderStatus;
  customer: {
    name: string;
    phone: string;
    address: string;
    postalCode: string;
  };
  shipping: ShippingMethod;
  shippingCost: number;
  subtotal: number;
  total: number;
  hasUnpriced: boolean;
  items: { name: string; brand: string; color?: string; quantity: number }[];
  receiptUrl: string | null;
};

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-secondary/40 px-3 text-sm text-foreground outline-none transition-colors duration-200 ease-out placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25";

const emptyForm: FormState = {
  slug: "",
  name: "",
  brand: brands[0],
  category: categories[0].slug,
  description: "",
  price: "",
  stock: "in-stock",
  specs: "",
  colors: "",
};

function parseSpecs(text: string) {
  return text
    .split("\n")
    .map((line) => {
      const [label, ...rest] = line.split(":");
      return { label: label?.trim() ?? "", value: rest.join(":").trim() };
    })
    .filter((spec) => spec.label && spec.value);
}

/** هر خط یک رنگ: «نام: #کد»؛ کد شش‌رقمی مثل #0B0B0C. */
function parseColors(text: string): ProductColor[] {
  return text
    .split("\n")
    .map((line) => {
      const [name, ...rest] = line.split(":");
      const raw = rest.join(":").trim();
      const hex = (raw.startsWith("#") ? raw : `#${raw}`).toLowerCase();

      return { name: name?.trim() ?? "", hex };
    })
    .filter((color) => color.name && /^#[0-9a-f]{6}$/.test(color.hex));
}

export default function AdminPage() {
  const id = useId();
  const [mode, setMode] = useState<Mode>("loading");
  const [tab, setTab] = useState<Tab>("products");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRow[] | null>(null);

  const loadProducts = useCallback(async () => {
    const response = await fetch("/api/admin/products");
    const data = await response.json();

    if (response.ok && Array.isArray(data.products)) {
      setProducts(data.products as Product[]);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    const response = await fetch("/api/admin/orders");
    const data = await response.json();

    if (response.ok && Array.isArray(data.orders)) {
      setOrders(data.orders as OrderRow[]);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/session")
      .then((response) => response.json())
      .then((data) => {
        if (cancelled) {
          return;
        }

        if (!data.configured) {
          setMode("setup");
          return;
        }

        if (!data.admin) {
          setMode("login");
          return;
        }

        setMode("ready");
        return loadProducts();
      })
      .catch(() => {
        if (!cancelled) {
          setMode("login");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadProducts]);

  async function submitAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);

    if (mode === "setup" && password !== confirm) {
      setAuthError("تکرار رمز یکی نیست.");
      return;
    }

    setAuthBusy(true);

    try {
      const response = await fetch(`/api/admin/${mode === "setup" ? "setup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setAuthError(typeof data.error === "string" ? data.error : "ورود انجام نشد.");
        return;
      }

      setPassword("");
      setConfirm("");
      setMode("ready");
      await loadProducts();
    } catch {
      setAuthError("ارتباط برقرار نشد؛ دوباره تلاش کنید.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setMode("login");
    setProducts([]);
    setOrders(null);
    setForm(emptyForm);
    setImages([]);
    setMessage(null);
  }

  function startEdit(product: Product) {
    setForm({
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      category: product.category,
      description: product.description,
      price: product.price ? String(product.price) : "",
      stock: product.stock,
      specs: (product.specs ?? [])
        .map((spec) => `${spec.label}: ${spec.value}`)
        .join("\n"),
      colors: (product.colors ?? [])
        .map((color) => `${color.name}: ${color.hex}`)
        .join("\n"),
    });
    setImages(getGalleryImages(product));
    setMessage(null);
  }

  function resetForm() {
    setForm(emptyForm);
    setImages([]);
    setMessage(null);
  }

  /** ترتیب عکس‌ها: اول اصلی، دوم هاور، بقیه اسلاید؛ این تابع جای عکس را عوض می‌کند. */
  function moveImage(index: number, target: 0 | 1) {
    if (index === target) {
      return;
    }

    setImages((current) => {
      const next = [...current];
      const [picked] = next.splice(index, 1);

      if (!picked) {
        return current;
      }

      next.splice(target, 0, picked);

      return next;
    });
  }

  async function uploadImages(files: FileList | null) {
    if (!files?.length) {
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const added: string[] = [];

      for (const file of Array.from(files).slice(0, 10)) {
        const upload = new FormData();

        upload.set("file", file);
        upload.set("slug", form.slug || "product");

        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: upload,
        });
        const data = await response.json();

        if (!response.ok) {
          setMessage(
            typeof data.error === "string" ? data.error : "بارگذاری عکس انجام نشد.",
          );
          break;
        }

        added.push(String(data.image));
      }

      if (added.length) {
        setImages((current) => [...current, ...added].slice(0, 10));
      }
    } catch {
      setMessage("بارگذاری عکس انجام نشد؛ دوباره تلاش کنید.");
    } finally {
      setUploading(false);
    }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setBusy(true);

    try {
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          images,
          specs: parseSpecs(form.specs),
          colors: parseColors(form.colors),
          price: form.price.trim() ? Number(form.price) : undefined,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(typeof data.error === "string" ? data.error : "ذخیره انجام نشد.");
        return;
      }

      setMessage("محصول ذخیره شد.");
      setForm(emptyForm);
      setImages([]);
      await loadProducts();
    } catch {
      setMessage("ارتباط برقرار نشد؛ دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(slug: string) {
    if (!window.confirm("این محصول حذف شود؟")) {
      return;
    }

    setMessage(null);

    const response = await fetch(
      `/api/admin/products?slug=${encodeURIComponent(slug)}`,
      { method: "DELETE" },
    );
    const data = await response.json();

    if (!response.ok) {
      setMessage(typeof data.error === "string" ? data.error : "حذف انجام نشد.");
      return;
    }

    setMessage("محصول حذف شد.");
    await loadProducts();
  }

  async function changeStatus(orderId: string, status: OrderStatus) {
    setMessage(null);

    const response = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, status }),
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(
        typeof data.error === "string" ? data.error : "تغییر وضعیت انجام نشد.",
      );
      return;
    }

    setMessage("وضعیت سفارش عوض شد.");
    await loadOrders();
  }

  if (mode === "loading") {
    return (
      <div className="mx-auto w-full max-w-[1200px] px-6 py-24 text-sm text-muted-foreground">
        در حال بررسی وضعیت مدیریت
      </div>
    );
  }

  if (mode === "login" || mode === "setup") {
    return (
      <div className="mx-auto w-full max-w-[520px] px-6 py-16 md:py-24">
        <div className="flex items-center gap-3">
          <LogoMark size={36} />
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            مدیریت سایت
          </p>
        </div>
        <h1 className="mt-6 font-display text-[28px] font-extrabold tracking-[-0.02em] md:text-[34px]">
          {mode === "setup" ? "تنظیم رمز مدیریت" : "ورود مدیریت"}
        </h1>
        <p className="mt-3 text-sm leading-[1.7] text-muted-foreground">
          {mode === "setup"
            ? "برای اولین بار یک رمز مدیریت بسازید؛ بعد از این با همان رمز وارد می‌شوید. رمز مدیریت با رمز کاربران جداست."
            : "رمز مدیریت را بنویسید تا محصولات و سفارش‌ها را ببینید و ویرایش کنید."}
        </p>

        <form
          onSubmit={submitAuth}
          noValidate
          className="glass-panel mt-8 flex flex-col gap-5 rounded-lg border border-border p-6 md:p-8"
        >
          <div className="grid gap-2">
            <label htmlFor={`${id}-password`} className="text-sm text-muted-foreground">
              رمز مدیریت
            </label>
            <input
              id={`${id}-password`}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "setup" ? "new-password" : "current-password"}
              minLength={8}
              required
              className={fieldClass}
            />
          </div>

          {mode === "setup" ? (
            <div className="grid gap-2">
              <label htmlFor={`${id}-confirm`} className="text-sm text-muted-foreground">
                تکرار رمز
              </label>
              <input
                id={`${id}-confirm`}
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
                className={fieldClass}
              />
            </div>
          ) : null}

          {authError ? (
            <p role="alert" className="text-sm text-destructive">
              {authError}
            </p>
          ) : null}

          <Button type="submit" size="lg" disabled={authBusy} className="h-12 rounded-lg">
            {mode === "setup" ? "ساختن رمز" : "ورود"}
          </Button>
        </form>
      </div>
    );
  }

  const editing = products.some((product) => product.slug === form.slug);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-24">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
            مدیریت سایت
          </p>
          <h1 className="font-display text-[30px] font-extrabold tracking-[-0.02em] md:text-[40px]">
            محصولات و سفارش‌ها
          </h1>
          <p className="max-w-xl text-sm leading-[1.7] text-muted-foreground">
            عکس اصلی، عکس هاور و اسلایدهای هر محصول را همین‌جا تعیین کنید؛ رنگ هم
            با «نام: #کد» اضافه می‌شود.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={logout}
          className="rounded-lg border-border"
        >
          خروج از مدیریت
        </Button>
      </header>

      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={tab === "products"}
          onClick={() => setTab("products")}
          className={`rounded-lg border px-4 py-2 text-sm transition-colors duration-200 ease-out ${
            tab === "products"
              ? "border-foreground/50 bg-secondary text-foreground"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          محصولات
        </button>
        <button
          type="button"
          aria-pressed={tab === "orders"}
          onClick={() => {
            setTab("orders");
            setOrders(null);
            void loadOrders();
          }}
          className={`rounded-lg border px-4 py-2 text-sm transition-colors duration-200 ease-out ${
            tab === "orders"
              ? "border-foreground/50 bg-secondary text-foreground"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          سفارش‌ها
        </button>
      </div>

      {message ? <p className="mt-6 text-sm text-muted-foreground">{message}</p> : null}

      {tab === "products" ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:items-start">
          <form
            onSubmit={save}
            noValidate
            className="glass-panel flex flex-col gap-5 rounded-lg border border-border p-6 md:p-8"
          >
            <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
              {editing ? "ویرایش محصول" : "محصول جدید"}
            </p>

            <div className="grid gap-2">
              <label htmlFor={`${id}-slug`} className="text-sm text-muted-foreground">
                نشانی لاتین
              </label>
              <input
                id={`${id}-slug`}
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                dir="ltr"
                placeholder="uwell-caliburn-g3"
                className={`${fieldClass} text-left`}
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${id}-name`} className="text-sm text-muted-foreground">
                نام محصول
              </label>
              <input
                id={`${id}-name`}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="پاد Uwell Caliburn G3"
                className={fieldClass}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor={`${id}-brand`} className="text-sm text-muted-foreground">
                  برند
                </label>
                <select
                  id={`${id}-brand`}
                  value={form.brand}
                  onChange={(event) => setForm({ ...form, brand: event.target.value })}
                  className={fieldClass}
                >
                  {brands.map((brand) => (
                    <option key={brand} value={brand} dir="ltr">
                      {brand}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2">
                <label htmlFor={`${id}-category`} className="text-sm text-muted-foreground">
                  دسته
                </label>
                <select
                  id={`${id}-category`}
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  className={fieldClass}
                >
                  {categories.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor={`${id}-price`} className="text-sm text-muted-foreground">
                  قیمت (تومان)
                </label>
                <input
                  id={`${id}-price`}
                  value={form.price}
                  onChange={(event) => setForm({ ...form, price: event.target.value })}
                  inputMode="numeric"
                  placeholder="خالی یعنی قیمت پس از تأیید"
                  className={fieldClass}
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor={`${id}-stock`} className="text-sm text-muted-foreground">
                  موجودی
                </label>
                <select
                  id={`${id}-stock`}
                  value={form.stock}
                  onChange={(event) =>
                    setForm({ ...form, stock: event.target.value as StockStatus })
                  }
                  className={fieldClass}
                >
                  <option value="in-stock">{stockLabel["in-stock"]}</option>
                  <option value="out-of-stock">{stockLabel["out-of-stock"]}</option>
                </select>
              </div>
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${id}-description`} className="text-sm text-muted-foreground">
                توضیح محصول
              </label>
              <textarea
                id={`${id}-description`}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                rows={4}
                placeholder="توضیح کوتاه؛ برای انتخاب، راهنما بده نه فشار فروش."
                className={`${fieldClass} h-auto min-h-28 py-3 leading-[1.7]`}
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${id}-specs`} className="text-sm text-muted-foreground">
                مشخصات فنی
              </label>
              <textarea
                id={`${id}-specs`}
                value={form.specs}
                onChange={(event) => setForm({ ...form, specs: event.target.value })}
                rows={4}
                placeholder={"باتری: ۶۹۰ میلی‌آمپر\nظرفیت: ۲ میلی‌لیتر"}
                className={`${fieldClass} h-auto min-h-28 py-3 leading-[1.7]`}
              />
              <p className="text-[13px] text-muted-foreground">
                هر خط یک مشخصه: «برچسب: مقدار».
              </p>
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${id}-colors`} className="text-sm text-muted-foreground">
                رنگ‌ها
              </label>
              <textarea
                id={`${id}-colors`}
                value={form.colors}
                onChange={(event) => setForm({ ...form, colors: event.target.value })}
                rows={3}
                placeholder={"مشکی: #0B0B0C\nنقره‌ای: #A1A1A6"}
                className={`${fieldClass} h-auto min-h-24 py-3 leading-[1.7]`}
              />
              <p className="text-[13px] text-muted-foreground">
                هر خط یک رنگ: «نام: #کد شش‌رقمی». همین رنگ‌ها در صفحه‌ی محصول
                برای انتخاب کاربر می‌آید.
              </p>
              {parseColors(form.colors).length ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {parseColors(form.colors).map((color) => (
                    <span
                      key={`${color.name}-${color.hex}`}
                      className="flex items-center gap-2 rounded-lg border border-border px-2 py-1 text-[13px] text-muted-foreground"
                    >
                      <span
                        aria-hidden
                        className="size-3.5 rounded-full border border-border"
                        style={{ backgroundColor: color.hex }}
                      />
                      {color.name}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${id}-files`} className="text-sm text-muted-foreground">
                عکس‌های محصول
              </label>
              <input
                id={`${id}-files`}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading}
                onChange={(event) => {
                  void uploadImages(event.target.files);
                  event.target.value = "";
                }}
                className="text-sm text-muted-foreground file:me-3 file:rounded-lg file:border file:border-border file:bg-secondary file:px-3 file:py-2 file:text-sm file:text-foreground"
              />
              <p className="text-[13px] text-muted-foreground">
                {uploading
                  ? "در حال بارگذاری عکس‌ها"
                  : "چند عکس را با هم انتخاب کنید. عکس اول عکس اصلی کارت است و عکس دوم عکس هاور."}
              </p>

              {images.length ? (
                <ul className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
                  {images.map((src, index) => (
                    <li
                      key={`${src}-${index}`}
                      className="flex flex-col gap-2 rounded-lg border border-border p-2"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-lg bg-secondary">
                        <Image
                          src={src}
                          alt=""
                          fill
                          sizes="120px"
                          className="object-cover"
                        />
                      </div>
                      <p className="text-[12px] text-muted-foreground">
                        {index === 0
                          ? "عکس اصلی"
                          : index === 1
                            ? "عکس هاور"
                            : `اسلاید ${toFaNumbers(index + 1)}`}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={index === 0}
                          onClick={() => moveImage(index, 0)}
                          className="rounded-lg border-border"
                        >
                          اصلی
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={index === 1}
                          onClick={() => moveImage(index, 1)}
                          className="rounded-lg border-border"
                        >
                          هاور
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() =>
                            setImages((current) =>
                              current.filter((_item, at) => at !== index),
                            )
                          }
                          className="rounded-lg text-muted-foreground hover:text-destructive"
                        >
                          حذف
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
              <Button type="submit" disabled={busy || uploading} className="rounded-lg px-6">
                ذخیره‌ی محصول
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="rounded-lg border-border"
              >
                فرم خالی
              </Button>
            </div>
          </form>

          <div className="glass-panel flex flex-col gap-4 rounded-lg border border-border p-6">
            <p className="text-[13px] font-medium tracking-[0.04em] text-muted-foreground">
              محصولات سایت ({toFaNumbers(products.length)})
            </p>

            {products.length === 0 ? (
              <p className="text-sm leading-[1.7] text-muted-foreground">
                هنوز محصولی اضافه نشده است.
              </p>
            ) : (
              <ul className="flex flex-col">
                {products.map((product) => {
                  const main = getGalleryImages(product)[0];

                  return (
                    <li
                      key={product.slug}
                      className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-b-0"
                    >
                      <div className="flex items-center gap-3">
                        {main ? (
                          <Image
                            src={main}
                            alt=""
                            width={44}
                            height={44}
                            className="size-11 rounded-lg border border-border object-cover"
                          />
                        ) : (
                          <span className="flex size-11 items-center justify-center rounded-lg border border-border">
                            <LogoMark size={18} />
                          </span>
                        )}
                        <div className="flex flex-col">
                          <p className="text-sm">{product.name}</p>
                          <p className="text-[13px] text-muted-foreground">
                            <span dir="ltr">{product.brand}</span> ·{" "}
                            {stockLabel[product.stock]}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => startEdit(product)}
                          className="h-9 rounded-lg border-border px-3 text-[13px]"
                        >
                          ویرایش
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => remove(product.slug)}
                          className="h-9 rounded-lg px-3 text-[13px] text-muted-foreground hover:text-destructive"
                        >
                          حذف
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-8">
          {orders === null ? (
            <p className="text-sm text-muted-foreground">در حال خواندن سفارش‌ها</p>
          ) : orders.length === 0 ? (
            <div className="glass-panel flex max-w-xl flex-col gap-2 rounded-lg border border-border p-6">
              <p className="text-sm">هنوز سفارشی ثبت نشده است.</p>
              <p className="text-[13px] text-muted-foreground">
                سفارش‌های سایت با فیش واریز همین‌جا می‌آیند.
              </p>
            </div>
          ) : (
            <ul className="grid gap-4 lg:grid-cols-2 lg:items-start">
              {orders.map((order) => {
                const method = shippingMethods.find(
                  (item) => item.slug === order.shipping,
                );

                return (
                  <li
                    key={order.id}
                    className="glass-panel flex flex-col gap-3 rounded-lg border border-border p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <p dir="ltr" className="w-fit text-sm">
                          {order.code}
                        </p>
                        <p className="text-[13px] text-muted-foreground">
                          {toFaNumbers(
                            new Date(order.createdAt).toLocaleDateString("fa-IR"),
                          )}
                        </p>
                      </div>
                      <select
                        value={order.status}
                        aria-label="وضعیت سفارش"
                        onChange={(event) =>
                          void changeStatus(
                            order.id,
                            event.target.value as OrderStatus,
                          )
                        }
                        className={`${fieldClass} h-9 w-auto`}
                      >
                        {orderStatuses.map((status) => (
                          <option key={status} value={status}>
                            {orderStatusLabel[status]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1 border-t border-border pt-3 text-[13px] text-muted-foreground">
                      <p className="text-sm text-foreground">
                        {order.customer.name} —{" "}
                        <span dir="ltr">{toFaNumbers(order.customer.phone)}</span>
                      </p>
                      <p>{order.customer.address}</p>
                      <p>کد پستی: {toFaNumbers(order.customer.postalCode)}</p>
                    </div>

                    <ul className="flex flex-col gap-1 border-t border-border pt-3 text-sm">
                      {order.items.map((item, index) => (
                        <li
                          key={`${item.name}-${index}`}
                          className="flex items-baseline justify-between gap-3"
                        >
                          <span className="text-muted-foreground">
                            {item.name}
                            {item.color ? ` · ${item.color}` : ""}
                          </span>
                          <span className="text-[13px]">
                            {toFaNumbers(item.quantity)} عدد
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-border pt-3 text-[13px] text-muted-foreground">
                      <span>
                        {method?.label} —{" "}
                        {method?.cost ? formatPrice(method.cost) : "بدون هزینه"}
                      </span>
                      <span className="font-display text-[16px] font-bold text-primary">
                        {order.hasUnpriced
                          ? "پس از تأیید"
                          : formatPrice(order.total)}
                      </span>
                    </div>

                    {order.receiptUrl ? (
                      <a
                        href={order.receiptUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[13px] text-muted-foreground underline-offset-4 transition-colors duration-200 ease-out hover:text-foreground hover:underline"
                      >
                        دیدن فیش واریز
                      </a>
                    ) : (
                      <p className="text-[13px] text-destructive">فیش ندارد</p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
