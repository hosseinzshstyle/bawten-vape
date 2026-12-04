import { NextResponse } from "next/server";
import { isAdmin, isAdminConfigured } from "@/lib/auth";

export async function GET() {
  return NextResponse.json({
    configured: await isAdminConfigured(),
    admin: await isAdmin(),
  });
}
