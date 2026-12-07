import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getStoreData,jsonLd} from '@/lib/store-data';
import {editorial,imageWebp,productHref} from '@/lib/catalog';
import {FloreaStorefront} from '@/components/FloreaStorefront';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const {initialProducts}=await getStoreData();const p=initialProducts.find(v=>v.slug===slug&&v.category!=='service');if(!p)return{};return {title:p.name,description:editorial(p).description,...(process.env.SITE_URL?{alternates:{canonical:productHref(p)}}:{}),openGraph:{title:p.name,description:editorial(p).description,...(process.env.SITE_URL&&!p.artVariant?{images:[new URL(imageWebp(p.imageUrl),process.env.SITE_URL).href]}:{})}}}
export default async function ProductPage({params}:Props){const {slug}=await params;const data=await getStoreData();const p=data.initialProducts.find(p=>p.slug===slug&&p.category!=='service');if(!p)notFound();const ld={'@context':'https://schema.org','@type':'Product',name:p.name,sku:p.slug,brand:{'@type':'Brand',name:'Florea'},description:editorial(p).description,...(!p.artVariant?{image:imageWebp(p.imageUrl)}:{}),offers:{'@type':'Offer',price:p.price,priceCurrency:'BYN',availability:p.inStock?'https://schema.org/InStock':'https://schema.org/OutOfStock',url:productHref(p)}};return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(ld)}}/><FloreaStorefront {...data} detailSlug={slug}/></>}
