import type {MetadataRoute} from 'next';
import {headers} from 'next/headers';
import {getStoreData} from '@/lib/store-data';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const h=await headers();const host=(h.get('x-forwarded-host')??h.get('host')??'localhost:3000').split(',')[0].trim();const origin=process.env.SITE_URL??`${h.get('x-forwarded-proto')==='http'?'http':'https'}://${/^[a-z0-9.-]+(:[0-9]+)?$/i.test(host)?host:'localhost:3000'}`;const {initialProducts}=await getStoreData();return ['/', '/atelier','/constructor','/delivery','/journal','/contacts','/privacy','/seller',...initialProducts.filter(p=>p.category!=='service').map(p=>'/bouquets/'+p.slug)].map(p=>({url:new URL(p,origin).href}))}
