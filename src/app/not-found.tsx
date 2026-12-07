import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {Wordmark} from '@/components/FloreaMark';
export default function NotFound(){return <><header className="site-header"><div className="shell header-inner"><Link href="/" aria-label="Florea — главная"><Wordmark/></Link></div></header><main className="shell info-page" id="main-content" style={{paddingBlock:'12vh'}}><div className="eyebrow"><span className="kicker-line"/>Florea / 404</div><h1>Страница не найдена</h1><p className="page-intro">Возможно, композиция больше не входит в коллекцию.</p><Link href="/#catalog" className="button-sand" style={{marginTop:24}}>Вернуться в каталог <ArrowRight size={15}/></Link></main></>}
