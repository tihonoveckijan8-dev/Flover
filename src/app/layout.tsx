import type { Metadata,Viewport } from 'next';
import type {ReactNode} from 'react';
import '@fontsource-variable/cormorant-garamond/wght.css';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/manrope/wght.css';
import './globals.css';
import './motion.css';
import './premium.css';
import './additions.css';
import './builder-studio.css';
import './mobile-polish.css';
import './ui.css';
import {RevealObserver} from '@/components/RevealObserver';
import {HummingbirdCursor} from '@/components/HummingbirdCursor';
export const metadata:Metadata={title:{default:'Florea — цветочное ателье в Минске',template:'%s — Florea'},description:'Авторские букеты, сезонные цветы и предметы для дома. Студийные фотографии, состав, размеры и условия доставки каждой композиции.',openGraph:{type:'website',locale:'ru_BY',siteName:'Florea',title:'Florea — цветочное ателье',description:'Сезонные цветы и ручная сборка в Минске.'},...(process.env.SITE_URL?{metadataBase:new URL(process.env.SITE_URL)}:{})};
export const viewport:Viewport={themeColor:'#111a15',width:'device-width',initialScale:1};
export default function RootLayout({children}:{children:ReactNode}){return <html lang="ru"><body><a href="#main-content" className="skip-link">К содержимому</a><RevealObserver/><HummingbirdCursor/>{children}</body></html>}
