// Local production assets; this script is never shipped to the browser.
// Every pose shares the same viewBox and the same beak-tip hotspot (1, 7 at 40px).
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const out = path.join(process.cwd(), 'public/cursors/flight-2');
const defs = `<defs>
 <linearGradient id="back" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#f2ead2"/><stop offset=".24" stop-color="#b8c5a1"/><stop offset=".57" stop-color="#738c70"/><stop offset="1" stop-color="#344e43"/></linearGradient>
 <linearGradient id="wing" x1=".87" y1="0" x2=".18" y2="1"><stop stop-color="#fff4d7"/><stop offset=".35" stop-color="#d5d2ac"/><stop offset=".72" stop-color="#97a58e"/><stop offset="1" stop-color="#607d6b"/></linearGradient>
 <linearGradient id="breast" x1=".03" y1=".1" x2=".86" y2="1"><stop stop-color="#365951"/><stop offset=".28" stop-color="#4d8273"/><stop offset=".6" stop-color="#acc8a9"/><stop offset="1" stop-color="#dedcc0"/></linearGradient>
 <linearGradient id="throat" x1="0" y1="0" x2=".9" y2=".8"><stop stop-color="#d5b58c"/><stop offset=".4" stop-color="#497969"/><stop offset=".77" stop-color="#74a99a"/><stop offset="1" stop-color="#274a41"/></linearGradient>
 <linearGradient id="tail" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5b7866"/><stop offset=".55" stop-color="#92a791"/><stop offset="1" stop-color="#d5d6b4"/></linearGradient>
 </defs>`;
const wings = {
 cruise: `<path d="M60 64C71 43 85 21 111 10C100 25 89 45 73 62Z" fill="#7b947d" stroke="#c4c9a7" stroke-width="1.1"/>
 <path d="M60 62C69 43 83 24 96 15C102 11 109 6 116 4C111 14 107 24 101 31C106 26 112 21 118 17C111 31 105 40 94 50L103 44C94 57 83 65 70 69C65 71 60 68 60 62Z" fill="url(#wing)" stroke="#384c40" stroke-width="1.1"/>
 <g fill="none" stroke="#52695a" stroke-width="1.05" opacity=".87"><path d="M64 65Q88 36 112 9M68 65Q92 43 111 24M73 64Q94 49 103 36M78 62L97 49M63 61Q77 40 89 31"/></g>
 <g fill="none" stroke="#f2e9c8" stroke-width="1.15" opacity=".9"><path d="M66 62Q83 39 104 18M71 62Q92 43 106 31M63 58Q77 35 88 28"/></g>`,
 glide:`<path d="M60 60Q81 39 112 36Q95 54 74 64Z" fill="#8da88d" stroke="#c9d3b3" stroke-width="1"/>
 <path d="M59 64C73 48 91 40 124 34C117 42 110 47 101 51C112 48 117 47 124 44C117 53 106 60 92 63L106 63Q85 74 67 72Q60 71 59 64Z" fill="url(#wing)" stroke="#394f43" stroke-width="1.2"/>
 <g fill="none" stroke="#566e5a" stroke-width="1.2"><path d="M63 66Q92 49 119 37M66 68Q96 55 116 48M70 69Q92 62 104 59M76 70L96 66"/></g><g fill="none" stroke="#e2e4c6"><path d="M67 63Q92 48 112 42M68 66Q94 54 112 50"/></g>`,
 fold: `<path d="M61 64Q84 55 105 63Q89 67 73 68Z" fill="#688573"/>
 <path d="M59 64C76 59 94 63 114 69C108 72 100 73 91 72L107 77Q90 82 75 77L83 83Q65 78 59 69Z" fill="url(#wing)" stroke="#405848" stroke-width="1.2"/>
 <g fill="none" stroke="#586e5e" stroke-width="1.1"><path d="M64 66Q87 66 109 69M64 68Q82 72 101 76M65 70Q76 76 86 77"/></g>`
};
const tail=`<g fill="url(#tail)" stroke="#435849" stroke-width="1.1"><path d="M73 78Q87 82 109 98Q91 95 74 86Z"/><path d="M74 82Q89 92 106 110Q86 103 70 88Z"/><path d="M70 84Q82 97 91 111Q77 106 65 90Z"/></g><g fill="none" stroke="#d0d7b6" stroke-width=".9"><path d="M74 85L101 105M77 84L104 96M71 87L87 105"/></g>`;
const body=`<path d="M41 46C40 37 44 31 51 31C61 30 64 39 64 46C68 53 76 55 79 67C81 76 79 83 88 92C77 90 67 89 59 82C50 74 49 66 47 59C44 54 41 52 41 46Z" fill="url(#back)" stroke="#b2c4a4" stroke-width="1.15"/>
 <path d="M42 47C43 54 47 58 51 59C56 58 62 52 62 46C67 56 71 69 78 77C73 83 77 86 81 89C68 85 57 78 53 70C49 63 49 58 45 55Z" fill="url(#breast)"/>
 <path d="M43 46Q50 45 59 40Q64 51 55 63Q46 60 43 46Z" fill="url(#throat)"/>
 <path d="M47 51Q51 52 57 47Q56 55 53 57Q49 56 47 51Z" fill="#c6a378" opacity=".88"/><path d="M43 36Q50 27 59 35Q51 34 44 42Z" fill="#caddb9"/>
 <path d="M56 35Q62 39 62 47" fill="none" stroke="#7fa88d" stroke-width="2"/>
 <path d="M44 44L2.3 21.7Q2 20.4 3.5 20.9L46.7 41.8Z" fill="#59675a" stroke="#d8dec3" stroke-width=".85"/>
 <path d="M3.5 21.1L44 42.5" stroke="#d1ceb2" stroke-width=".7"/>
 <path d="M45 43C47 40 51 39 54 40" fill="none" stroke="#e2e6cf" stroke-width="1.6"/>
 <circle cx="49.4" cy="42.1" r="3.4" fill="#283e33" stroke="#d4dfc4" stroke-width="1"/><circle cx="48.7" cy="41.2" r="1" fill="#fff8de"/>
 <g fill="none" stroke="#d6dfbf" stroke-width=".9" opacity=".8"><path d="M46 49l3 2 2-3m0 4 3 2 2-4m-9 3 3 2 2-2m1 3 3 1 2-3M55 66q4 5 7 5m-6-1 7 6m-3-4 8 6m-8 0 7 5M72 78l8 7"/></g>`;
function art(pose){return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">${defs}${tail}${body}${wings[pose]}</svg>`}
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const names={cruise:'hummingbird',glide:'hummingbird-glide',fold:'hummingbird-fold'};
 for(const [pose,name] of Object.entries(names)){
  const svg=Buffer.from(art(pose));
  for(const d of [1,2])await sharp(svg,{density:288}).resize(40*d,40*d).png({compressionLevel:9,palette:true,quality:95}).toFile(path.join(out,`${name}${d===2?'@2x':''}.png`));
 }
 // A small naturalist's plate on the cover, in the same hand as the cursor.
 const drawing=art('cruise').replace('width="128" height="128"','width="256" height="256"');
 await fs.writeFile(path.join(out,'study.svg'),drawing);
 const engraving=tail+body+wings.cruise;
 const sketch=engraving.replace(/fill="url\([^"]+\)"/g,'fill="#364337"').replace(/stroke="#[a-f0-9]+"/gi,'stroke="#c7cbb0"').replace(/fill="#[a-f0-9]+"/gi,'fill="#495442"');
 const seal=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 148 148"><defs><path id="letters" d="M 74 14 a 60 60 0 1 1 -0.01 0"/></defs><g fill="none" stroke="#aeb89f"><circle cx="74" cy="74" r="70" stroke-width=".7"/><circle cx="74" cy="74" r="52.8" stroke-width=".7"/></g><text fill="#d3d6c0" font-family="Georgia,serif" font-size="9.3" letter-spacing="2.2" textLength="374" lengthAdjust="spacing"><textPath xlink:href="#letters">FLOREA · ATELIER BOTANIQUE · MOSCOU · </textPath></text><g transform="translate(31 32) scale(.68)">${sketch}</g></svg>`;
 await fs.writeFile(path.join(out,'atelier-seal.svg'),seal);
 console.log('Three native cursor poses rendered at 40px and 80px.');
})().catch(e=>{console.error(e);process.exit(1)});
