import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * داده‌های سایت در `site/data/` (JSON) ذخیره می‌شوند؛ بدون بک‌اند و دیتابیس بیرونی.
 * وقتی سایت با `next dev` یا `next start` از پوشه‌ی `site` اجرا شود، `process.cwd()`
 * همان پوشه‌ی `site` است.
 */
export const dataDir = path.join(process.cwd(), "data");

export async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(path.join(dataDir, file), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJson(file: string, value: unknown) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(path.join(dataDir, file), JSON.stringify(value, null, 2), "utf8");
}
