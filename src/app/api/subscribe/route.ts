import {NextRequest,NextResponse} from 'next/server';
import {db} from '@/db';
import {subscribers} from '@/db/schema';
export const dynamic='force-dynamic';
export async function POST(req:NextRequest){const data=await req.json().catch(()=>null);if(data?.consent!==true)return NextResponse.json({error:'Для подписки нужно согласие на обработку адреса'},{status:400});const email=typeof data?.email==='string'?data.email.trim().toLowerCase():'';if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return NextResponse.json({error:'Введите корректный адрес почты'},{status:400});try{await db.insert(subscribers).values({email,source:'atelier-letter'}).onConflictDoNothing({target:subscribers.email});return NextResponse.json({ok:true},{status:200,headers:{'Cache-Control':'no-store'}})}catch{return NextResponse.json({error:'Не удалось сохранить адрес. Попробуйте позже.'},{status:500})}}
