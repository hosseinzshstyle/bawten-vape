import "server-only";
import type { Product } from "@/lib/catalog";
import { readJson, writeJson } from "@/lib/store";

const FILE = "products.json";

export async function getProducts(): Promise<Product[]> {
  const list = await readJson<Product[]>(FILE, []);
  return Array.isArray(list) ? list : [];
}

export async function findProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((product) => product.slug === slug);
}

export async function saveProduct(product: Product): Promise<Product> {
  const list = await getProducts();
  const index = list.findIndex((item) => item.slug === product.slug);

  if (index >= 0) {
    list[index] = product;
  } else {
    list.push(product);
  }

  await writeJson(FILE, list);

  return product;
}

export async function removeProduct(slug: string): Promise<boolean> {
  const list = await getProducts();
  const next = list.filter((product) => product.slug !== slug);

  if (next.length === list.length) {
    return false;
  }

  await writeJson(FILE, next);

  return true;
}
