import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { contactRequests } from '@/db/schema';
export const dynamic = 'force-dynamic';
const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!body?.consent || name.length < 2 || name.length > 80 || email.length > 254 || !validEmail.test(email) || message.length < 10 || message.length > 2000) {
    return NextResponse.json({ error: 'Проверьте имя, адрес почты, текст и согласие на обработку данных.' }, { status: 400 });
  }
  try {
    await db.insert(contactRequests).values({ name, email, message });
    return NextResponse.json({ ok: true, message: 'Обращение сохранено.' }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Не удалось сохранить обращение. Попробуйте позже.' }, { status: 500 });
  }
}
