import path from "node:path";
import { promises as fs } from "node:fs";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";

const imageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "دسترسی مدیریت لازم است." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const slug = String(form?.get("slug") ?? "").trim().toLowerCase();

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "عکس انتخاب نشده است." }, { status: 400 });
  }

  const extension = imageTypes[file.type];

  if (!extension) {
    return NextResponse.json({ error: "فقط JPG، PNG یا WebP." }, { status: 400 });
  }

  if (file.size > 3 * 1024 * 1024) {
    return NextResponse.json({ error: "حجم عکس باید کمتر از ۳ مگابایت باشد." }, { status: 400 });
  }

  const safe = slug.replace(/[^a-z0-9-]/g, "").slice(0, 48) || "product";
  const fileName = `${safe}-${Date.now()}.${extension}`;
  const directory = path.join(process.cwd(), "public", "product-images");

  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(
    path.join(directory, fileName),
    Buffer.from(await file.arrayBuffer()),
  );

  return NextResponse.json({ image: `/product-images/${fileName}` });
}
