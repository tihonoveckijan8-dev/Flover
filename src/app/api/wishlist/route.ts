import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { wishlistItems } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { attachSessionCookie, getOrCreateSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const { sessionId, isNew } = await getOrCreateSessionId();
    const rows = await db
      .select({ productId: wishlistItems.productId })
      .from(wishlistItems)
      .where(eq(wishlistItems.sessionId, sessionId));

    const res = NextResponse.json({
      productIds: rows.map((r) => r.productId),
    });
    return isNew ? attachSessionCookie(res, sessionId) : res;
  } catch (err) {
    console.error("GET /api/wishlist error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить избранное" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const { sessionId, isNew } = await getOrCreateSessionId();
    const body = await request.json();
    const productId = Number(body.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: "Некорректный товар" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(wishlistItems)
      .where(
        and(
          eq(wishlistItems.sessionId, sessionId),
          eq(wishlistItems.productId, productId)
        )
      );

    let saved: boolean;
    if (existing) {
      await db.delete(wishlistItems).where(eq(wishlistItems.id, existing.id));
      saved = false;
    } else {
      await db.insert(wishlistItems).values({ sessionId, productId });
      saved = true;
    }

    const rows = await db
      .select({ productId: wishlistItems.productId })
      .from(wishlistItems)
      .where(eq(wishlistItems.sessionId, sessionId));

    const res = NextResponse.json({
      saved,
      productIds: rows.map((r) => r.productId),
    });
    return isNew ? attachSessionCookie(res, sessionId) : res;
  } catch (err) {
    console.error("POST /api/wishlist error:", err);
    return NextResponse.json(
      { error: "Не удалось обновить избранное" },
      { status: 500 }
    );
  }
}
