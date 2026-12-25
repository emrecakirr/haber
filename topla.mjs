// Haber akışlarını ve canlı yayın adreslerini toplar, site/ klasörünü hazırlar.
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
const cfg=JSON.parse(await readFile('kaynaklar.json','utf8')),now=Date.now(),H=36e5;
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(15000),headers:{'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','accept-language':'tr-TR,tr;q=0.9',cookie:'SOCS=CAI'}});if(!r.ok)throw Error(r.status);return new Uint8Array(await r.arrayBuffer())};
const N={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',hellip:'…',ndash:'–',mdash:'—',uuml:'ü',ouml:'ö',ccedil:'ç',Uuml:'Ü',Ouml:'Ö',Ccedil:'Ç'};
const ent=s=>s.replace(/&(#x?[\da-f]+|\w+);/gi,(m,e)=>{if(e[0]!=='#')return N[e]??m;const c=/^#x/i.test(e)?parseInt(e.slice(2),16):+e.slice(1);return c>0&&c<0x110000?String.fromCodePoint(c):''});
const un=s=>/<!\[CDATA\[/.test(s)?s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').trim():ent(s).trim();
const strip=s=>ent(s.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
const url=u=>{try{const x=new URL(u.trim());return /^https?:$/.test(x.protocol)?x.href:''}catch{return''}};
function telegram(f,b){   // herkese açık kanalın web önizlemesi
 const out=[],lim=f.kat?72:30;
 for(const x of new TextDecoder().decode(b).split('tgme_widget_message_wrap').slice(1)){
  const id=(x.match(/data-post="([\w]+\/\d+)"/)||[])[1],p=Date.parse((x.match(/<time[^>]+datetime="([^"]+)"/)||[])[1]),h=(x.match(/tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/)||[])[1];
  if(!id||!p||!h||now-p>lim*H)continue;
  const L=h.replace(/<br\s*\/?>/g,'\n').split('\n').map(strip).filter(l=>/[a-zçğıöşü]{3}/i.test(l)&&!/^https?:\S+$/.test(l));
  if(!L.length||/^(channel|the (owner|account))\b/i.test(L[0]))continue;
  const t=L[0].replace(/https?:\S+/g,'').trim();if(t.length<12)continue;
  out.push({t:t.length>150?t.slice(0,147).replace(/\s\S*$/,'')+'…':t,l:'https://t.me/'+id,p:Math.min(p,now),s:f.ad,im:'',d:L.slice(1).join(' ').slice(0,260),g:0})}
 return out}
const {grupla,benzer}=new Function(await readFile('puan.js','utf8')+';return{grupla,benzer}')();
function parse(f,b,enEski=(f.kat?72:30)*H){
 if(f.tg)return telegram(f,b);
 const enc=(new TextDecoder('latin1').decode(b.slice(0,200)).match(/encoding=["']([\w-]+)/)||[])[1]||'utf-8';
 let s;try{s=new TextDecoder(enc).decode(b)}catch{s=new TextDecoder().decode(b)}
 const out=[];
 [...s.matchAll(/<(item|entry)[\s>]([\s\S]*?)<\/\1>/g)].forEach(([, ,x],rank)=>{
  const tag=(...n)=>{for(const k of n){const m=x.match(new RegExp(`<${k}(?:\\s[^>]*)?>([\\s\\S]*?)</${k}>`,'i'));if(m)return un(m[1])}return''};
  let t=strip(tag('title')),l=url(tag('link'))||url(ent((x.match(/<link[^>]+href=["']([^"']+)/i)||[])[1]||''))||url(tag('guid')),p=Date.parse(tag('pubDate','dc:date','published','updated'));
  if(!t||!l||!p)return;
  if(p>now+3e5&&p<now+3.1*H)p-=3*H;
  p=Math.min(p,now);if(now-p>enEski)return;
  const g=l.includes('news.google.com');let src=f.ad;
  if(g){t=t.replace(/\s+[-–|]\s+[^-–|]+$/,'');if(f.id==='google'||/^g(hava|tek|yz|gun)$/.test(f.id))src=tag('source')||src}
  const raw=tag('description','summary');
  const im=url(ent((x.match(/<(?:enclosure|media:content|media:thumbnail)[^>]+url=["']([^"']+)/i)||raw.match(/<img[^>]+src=["']([^"']+)/)||[])[1]||tag('image')));
  out.push({t,l,p,s:src,im,d:g?'':strip(raw).slice(0,260),g:f.id==='google'?rank+1:0})});
 return out}
const feeds={_at:now};
await Promise.all(cfg.haberKaynaklari.map(async f=>{
 let best=[];
 for(const u of f.urls){try{const i=parse(f,await get(u));if(i.length>best.length)best=i;if(i.some(x=>now-x.p<(f.kat?72:12)*H))break}catch(e){console.log(f.id,u.slice(0,60),String(e.message||e))}}
 feeds[f.id]=best.slice(0,120);console.log(f.id,best.length)}));
const live={};
await Promise.all([...cfg.turkKanallari,...cfg.yabanciKanallar].map(async c=>{
 live[c.kanal]=null;
 try{const s=new TextDecoder().decode(await get(`https://www.youtube.com/@${c.kanal}/live`)),m=s.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/);
  if(m&&s.includes('"isLiveNow":true')&&s.includes('"playableInEmbed":true'))live[c.kanal]=m[1];
  else if(s.includes('"externalId"'))live[c.kanal]=''}catch(e){console.log(c.kanal,String(e.message||e))}}));
console.log(live);
if(!Object.values(feeds).some(v=>v.length))throw Error('Hiçbir kaynağa ulaşılamadı; eski sayfa yayında kalıyor.');
// Haftanın önemli haberleri: önceki yayındaki dosyayı alır, bugünü ekler, eksik günleri Google Haberler'den tamamlar.
const gun=p=>new Date(p+3*H).toISOString().slice(0,10),bekle=ms=>new Promise(r=>setTimeout(r,ms));
let eski={};try{eski=JSON.parse(new TextDecoder().decode(await get('https://cakiremre.com/haber/veri/hafta.json'))).gunler||{}}catch(e){console.log('hafta: ilk kayıt',String(e.message||e))}
const gunler={};for(let i=0;i<7;i++){const g=gun(now-i*24*H);gunler[g]=eski[g]||{tam:false,h:[]}}
const ekle=(cl,enAz)=>{for(const c of cl.filter(c=>c.gen&&c.src.length>=enAz&&c.hs>=5).sort((a,b)=>b.hs-a.hs)){const G=gunler[gun(c.p)];if(!G)continue;
 const x={t:c.t.slice(0,170),l:c.l,p:c.p,n:c.src.length,h:+c.hs.toFixed(1)},k=G.h.findIndex(y=>benzer(x.t,y.t));if(k<0)G.h.push(x);else if(G.h[k].h<x.h)G.h[k]=x}
 for(const G of Object.values(gunler))G.h=G.h.sort((a,b)=>b.h-a.h).slice(0,8)};
ekle(grupla(cfg.haberKaynaklari.filter(f=>!f.kat).flatMap(f=>feeds[f.id].map(i=>({...i})))),3);
const Q=['deprem OR saldırı OR patlama OR yangın OR kaza','cumhurbaşkanı OR bakanlığı OR TBMM OR "merkez bankası" OR "asgari ücret"','ABD OR Rusya OR Ukrayna OR İsrail OR İran OR Suriye OR NATO'];
for(const g of Object.keys(gunler).slice(1)){if(gunler[g].tam)continue;
 try{const s=[],son=gun(Date.parse(g)+24*H);for(const q of Q){s.push(...parse({id:'ggun',ad:'Google Haberler'},await get('https://news.google.com/rss/search?q='+encodeURIComponent(`(${q}) after:${g} before:${son}`)+'&hl=tr&gl=TR&ceid=TR:tr'),9*24*H));await bekle(2500)}
  ekle(grupla(s),4);gunler[g].tam=s.length>50;console.log('hafta',g,s.length,gunler[g].h.slice(0,3).map(x=>x.n+' '+x.t.slice(0,60)).join(' | '))}catch(e){console.log('hafta',g,String(e.message||e));break}}
const bilgi={};try{const x=new TextDecoder().decode(await get('https://www.tcmb.gov.tr/kurlar/today.xml')),k=c=>+(x.match(new RegExp(`CurrencyCode="${c}"[\\s\\S]*?<ForexBuying>([\\d.]+)`))||[])[1]||0;Object.assign(bilgi,{usd:k('USD'),eur:k('EUR'),tarih:(x.match(/Tarih="([^"]+)/)||[])[1]});console.log('kur',bilgi)}catch(e){console.log('kur',String(e.message||e))}
await mkdir('site/veri',{recursive:true});
await writeFile('site/veri/feeds.json',JSON.stringify(feeds));await writeFile('site/veri/hafta.json',JSON.stringify({gunler}));await writeFile('site/veri/bilgi.json',JSON.stringify(bilgi));await writeFile('site/veri/live.json',JSON.stringify(live));
for(const f of['index.html','puan.js','kaynaklar.json','manifest.json','ikon.png'])await copyFile(f,'site/'+f);
