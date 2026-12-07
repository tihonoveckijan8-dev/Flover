import type {ReactNode} from 'react';

// One hand for every single flower: catalogue tiles and the constructor share these drawings.
export type StemKind='rose'|'peony'|'ranunculus'|'tulip'|'anemone'|'hydrangea'|'eucalyptus';
export interface Tone{base:string;light:string;deep:string}
const TONES:Record<string,Tone>={
 blush:{base:'#e6c1b2',light:'#f4dfd3',deep:'#b88979'},
 burgundy:{base:'#7f3142',light:'#a34d5e',deep:'#4b1a26'},
 pink:{base:'#e3b5b8',light:'#f2d5d4',deep:'#b47f86'},
 ivory:{base:'#ebe4cd',light:'#f8f3e3',deep:'#b7ae8c'},
 white:{base:'#efede0',light:'#fcfbf1',deep:'#b0b09d'},
 green:{base:'#c3cd9f',light:'#e0e3be',deep:'#8c9a6a'},
 sage:{base:'#84997f',light:'#aebda4',deep:'#51694f'},
};
export const isStemArt=(v?:string|null):v is string=>!!v&&v.startsWith('stem:');
export function parseStem(v?:string|null):{kind:StemKind;tone:Tone}{
 const [,kind='rose',tone='blush']=(v??'').split(':');
 return {kind:kind as StemKind,tone:TONES[tone]??TONES.blush};
}
const ring=(n:number,r:number,draw:(x:number,y:number,deg:number,i:number)=>ReactNode,offset=0)=>Array.from({length:n},(_,i)=>{const a=offset+i*Math.PI*2/n;return draw(Math.cos(a)*r,Math.sin(a)*r,a*180/Math.PI,i)});

export function Sprig({x1,y1,x2,y2,tone,leaves=9,scale=1}:{x1:number;y1:number;x2:number;y2:number;tone:Tone;leaves?:number;scale?:number}){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,deg=Math.atan2(dy,dx)*180/Math.PI;
 return <g>
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={tone.deep} strokeWidth={1.5*scale} strokeLinecap="round"/>
  {Array.from({length:leaves},(_,i)=>{const t=.3+.68*i/Math.max(1,leaves-1),side=i%2?1:-1,r=(8.6-3.7*t)*scale,cx=x1+dx*t+nx*side*r*.92,cy=y1+dy*t+ny*side*r*.92;
   return <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r*.8} transform={`rotate(${deg+side*38} ${cx} ${cy})`} fill={i%3?tone.base:tone.light} stroke={tone.deep} strokeWidth={.6*scale}/>})}
  <ellipse cx={x2} cy={y2} rx={3.6*scale} ry={2.8*scale} transform={`rotate(${deg} ${x2} ${y2})`} fill={tone.light} stroke={tone.deep} strokeWidth={.5*scale}/>
 </g>;
}

// Drawn around 0,0 with a radius of roughly 30 units.
export function FlowerHead({kind,tone}:{kind:StemKind;tone:Tone}){
 switch(kind){
  case 'peony':return <g>
   {ring(9,19,(x,y,_d,i)=><circle key={'o'+i} cx={x} cy={y} r="12.5" fill={tone.base} stroke={tone.deep} strokeWidth=".7"/>)}
   {ring(7,11,(x,y,_d,i)=><circle key={'m'+i} cx={x} cy={y} r="10" fill={tone.light} stroke={tone.deep} strokeWidth=".6"/>,.4)}
   {ring(5,5,(x,y,_d,i)=><circle key={'c'+i} cx={x} cy={y} r="6" fill={tone.base} stroke={tone.deep} strokeWidth=".5"/>,.9)}
   <circle r="2.8" fill={tone.deep} opacity=".55"/></g>;
  case 'ranunculus':return <g>{[28,23,18,13,8].map((r,i)=><circle key={r} r={r} fill={i%2?tone.light:tone.base} stroke={tone.deep} strokeWidth=".8"/>)}<circle r="3.4" fill="#96a063"/></g>;
  case 'tulip':return <g>
   <path d="M-15-4C-18-28-5-33 0-21C5-33 18-28 15-4C15 13 6 22 0 22C-6 22-15 13-15-4Z" fill={tone.base} stroke={tone.deep} strokeWidth=".9"/>
   <path d="M0-21C-7-6-6 10 0 22C6 10 7-6 0-21Z" fill={tone.light} stroke={tone.deep} strokeWidth=".7"/></g>;
  case 'anemone':return <g>
   {ring(7,15,(x,y,d,i)=><ellipse key={i} cx={x} cy={y} rx="14" ry="10.5" transform={`rotate(${d} ${x} ${y})`} fill={i%2?tone.light:tone.base} stroke={tone.deep} strokeWidth=".7"/>)}
   <circle r="11.5" fill="none" stroke="#262b26" strokeWidth="1.4" strokeDasharray="1 2.4"/><circle r="8.5" fill="#262b26"/></g>;
  case 'hydrangea':return <g>{Array.from({length:19},(_,i)=>{const a=i*2.39996,r=6.6*Math.sqrt(i),x=Math.cos(a)*r,y=Math.sin(a)*r;
   return <g key={i}><circle cx={x} cy={y} r="7.6" fill={i%3?tone.base:tone.light} stroke={tone.deep} strokeWidth=".6"/><circle cx={x} cy={y} r="1.3" fill={tone.deep}/></g>})}</g>;
  case 'eucalyptus':return <Sprig x1={2} y1={31} x2={-2} y2={-30} tone={tone} leaves={7} scale={1.05}/>;
  default:return <g>
   <circle r="27" fill={tone.base} stroke={tone.deep} strokeWidth=".8"/>
   {ring(5,15,(x,y,d,i)=><ellipse key={i} cx={x} cy={y} rx="15" ry="12" transform={`rotate(${d+90} ${x} ${y})`} fill={tone.light} opacity=".74" stroke={tone.deep} strokeWidth=".7"/>)}
   <circle r="11" fill={tone.base} stroke={tone.deep} strokeWidth=".8"/>
   <path d="M-5 1a5 5 0 1 1 5 5a8 8 0 0 1-8-8" fill="none" stroke={tone.deep} strokeWidth="1"/></g>;
 }
}

// Portrait 2:3 plate for catalogue cards, details and the basket.
export function StemTile({variant,className}:{variant:string;className?:string}){
 const {kind,tone}=parseStem(variant);
 return <svg viewBox="0 0 200 300" className={className} role="img" aria-hidden="true">
  <circle cx="100" cy="108" r="76" fill="none" stroke="#cfe2c4" strokeOpacity=".13"/>
  <circle cx="100" cy="108" r="58" fill="none" stroke="#cfe2c4" strokeOpacity=".08" strokeDasharray="2 7"/>
  {kind==='eucalyptus'?<Sprig x1={106} y1={286} x2={94} y2={34} tone={tone} leaves={12} scale={2.35}/>:<>
   <path d="M100 288C95 232 108 182 100 122" fill="none" stroke="#5f7a57" strokeWidth="3.2" strokeLinecap="round"/>
   <path d="M101 216C78 208 66 192 64 172C86 176 98 192 101 216Z" fill="#6f8a66" stroke="#4d6648" strokeWidth=".9"/>
   <path d="M102 248C124 240 134 224 136 206C116 210 105 226 102 248Z" fill="#627d5b" stroke="#4d6648" strokeWidth=".9"/>
   <g transform={`translate(100 ${kind==='tulip'?94:108}) scale(${kind==='hydrangea'?2:kind==='tulip'?2.5:2.15})`}><FlowerHead kind={kind} tone={tone}/></g></>}
 </svg>;
}
