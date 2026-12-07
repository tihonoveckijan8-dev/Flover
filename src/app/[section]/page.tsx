import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getStoreData} from '@/lib/store-data';
import {FloreaStorefront} from '@/components/FloreaStorefront';
import {pageTitles,type Section} from '@/components/AtelierInfo';
export const dynamic='force-dynamic';
type Props={params:Promise<{section:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {section}=await params;return {title:pageTitles[section as Section]??'Страница не найдена',...(['account','favorites'].includes(section)?{robots:{index:false,follow:false}}:{})}}
export default async function Page({params}:Props){const {section}=await params;if(!Object.hasOwn(pageTitles,section))notFound();return <FloreaStorefront {...await getStoreData()} section={section as Section}/>;}
