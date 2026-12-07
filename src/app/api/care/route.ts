import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { careGuides } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const guides = await db.select().from(careGuides).orderBy(asc(careGuides.id));
    return NextResponse.json({ guides });
  } catch (err) {
    console.error("GET /api/care error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить советы по уходу" },
      { status: 500 }
    );
  }
}
