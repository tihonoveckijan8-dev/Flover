import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { promoCodes } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const list = await db
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.isActive, true));
    return NextResponse.json({ promoCodes: list });
  } catch (err) {
    console.error("GET /api/promo error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить промокоды" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const body = await request.json();
    const rawCode = String(body.code ?? "")
      .trim()
      .toUpperCase();

    if (!rawCode) {
      return NextResponse.json(
        { error: "Введите промокод" },
        { status: 400 }
      );
    }

    const [promo] = await db
      .select()
      .from(promoCodes)
      .where(and(eq(promoCodes.code, rawCode), eq(promoCodes.isActive, true)));

    if (!promo) {
      return NextResponse.json(
        { error: "Промокод не найден или уже не действует" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      promo: {
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        description: promo.description,
      },
    });
  } catch (err) {
    console.error("POST /api/promo error:", err);
    return NextResponse.json(
      { error: "Ошибка проверки промокода" },
      { status: 500 }
    );
  }
}
