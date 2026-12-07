import {NextResponse,type NextRequest} from 'next/server';
export function proxy(req:NextRequest){
 if(!['GET','HEAD','OPTIONS'].includes(req.method)){
  if(req.headers.get('sec-fetch-site')==='cross-site')return NextResponse.json({error:'Запрос должен быть отправлен с сайта ателье'},{status:403});
  if(Number(req.headers.get('content-length')??0)>16384)return NextResponse.json({error:'Слишком большой запрос'},{status:413});
  if(req.method!=='DELETE'&&!req.headers.get('content-type')?.includes('application/json'))return NextResponse.json({error:'Ожидается JSON'},{status:415});
 }
 return NextResponse.next();
}
export const config={matcher:'/api/:path*'};
