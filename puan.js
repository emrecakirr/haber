/* ---------- haberler: aynı olayı grupla, puanla ---------- */
const STOP=new Set('ve ile bir bu da de için son dakika haber haberi haberleri mi mu ne en çok daha gibi sonra kadar olan oldu olarak var yok yeni göre ilk nasıl neden işte the ki o şu her hangi kim canlı video açıklama açıklaması açıkladı etti dedi belli of in to for and on with after from at as is its by new over an how what'.split(' '));
const low=s=>s.toLocaleLowerCase('tr');
const toks=t=>[...new Set(low(t).replace(/['’`][a-zçğıöşü]+/g,'').split(/[^0-9a-zçğıöşüâîû]+/).filter(w=>w&&!STOP.has(w)&&(w.length>2||/\d/.test(w))).map(w=>w.slice(0,5)))];
const KEY=[[4,/deprem|tsunami|patlama|darbe girişim|nükleer|savaş ilan|suikast|uçak düştü|uçağı düştü|şehit (oldu|düştü|haberi)|terör saldırı|katliam|sokağa çıkma yasağı|olağanüstü hal/],
[3,/saldırı|füze|vuruldu|can kaybı|hayatını kaybetti|öldü|\bölü\b|yangın|sel felaketi|çatışma|ateşkes|istifa|tutukland|asgari ücret|faiz karar|enflasyon|seçim sonuç|görevden al|rehin|bombala/],
[2,/cumhurbaşkanı|erdoğan|özel['’ ]|bakanlığı|merkez bankası|gözaltı|operasyon|tbmm|meclis|nato|birleşmiş milletler|avrupa birliği|trump|putin|netanyahu|gazze|iran|ukrayna|suriye|mahkeme|kaza|emekli|zam |dolar|seçim|yaptırım|salgın|msb|savunma/]];
const JUNK=/ne pişirsem|menüsü|yemek tarif|işçi alacak|memur alım|t\.c\..*(mahkeme|memurluğu|dairesi|müdürlüğü)|satış memurluğu|hukuk mahkemesi$|işçi alımı|personel alımı|son durum|başsağlığı|deprem mi oldu|son depremler|burç|kaç yaşında|nereli|kimdir|saat kaçta|hangi kanalda|ne zaman (başlıyor|çıkacak|oynanacak)|nasıl yapılır|tarifi|reyting|galeri|foto|çekiliş|bulmaca|şans topu|çılgın sayısal|muhtemel 11|izle\b|indirim|aktüel|bim |a101|son bölüm|fragman|rüyada|transfer|magazin/;
const AIR=/havacılık|havayolu|hava yolları|\buçak|uçağı|uçuş|havalimanı|havaalanı|\bthy\b|pegasus|\bajet|\bpilot|helikopter|tusaş|\bkaan['’ ](?:uça|savaş|ın)|hürjet|kızılelma|airbus|boeing|f-16|f-35|s-400/;
const INC=/kaza|düştü|düşen|çakıldı|acil iniş|zorunlu iniş|pistten çık|kırım|yangın|türbülans|arıza|kuş çarp|çarpış|vuruldu|crash|emergency|divert|abort|incident|accident|collision|collid|runway excursion|engine (fire|bang|failure)|shoots? down|turbulence|smoke|evacuat|ditch|grounded|strike/;
const AK=[[4,/uça(k|ğı) düştü|çakıldı|crash|killed|fatal|shoots? down|yere indir|grounded/],[3,/acil iniş|zorunlu iniş|pistten çık|emergency|abort|collision|collid|ditch|s-400|kaza|grev|iflas/],[2,/\bthy\b|türk hava yolları|pegasus|\bajet|tusaş|\bkaan\b|hürjet|kızılelma|havelsan|baykar|sipariş|teslim|shgm|dhmi|faa\b|easa|divert|rekor/]];
const YZ=/yapay zek|chatgpt|openai|\bgemini\b|\bclaude\b|anthropic|nvidia|copilot|deepseek|\bgrok\b|\bllms?\b|artificial intelligence|\bai\b|\bagi\b/;
const TEK=/teknoloji|iphone|android|yazılım|siber|\brobot|\buydu|spacex|starlink|\btesla\b|elektrikli (otomobil|araç)|\bçip|\bapple\b|\bgoogle\b|microsoft|\bmeta\b|whatsapp|instagram/;
const TK=[[4,/veri sızıntı|hacklen|siber saldırı|data breach|hacked|erişim engel/],[3,/yasakla|yasa tasarı|dava|satın al|milyar dolar|iflas|lawsuit|acqui|\bban(s|ned)?\b|billion|sues/],[2,/tanıttı|tanıtıldı|duyurdu|yayınladı|yeni model|güncelleme|launch|release|unveil|introduc|announce|yatırım/]];
const TJ=/indirim|kampanya|% off|deals?\b|önerileri|en iyi|hangi .* alınmalı|\bdizi|bölüm|fragman|best |how to|nedir|hisse|film/;
const lv=s=>s>=8?'k':s>=5?'o':s>=2.6?'d':'';
const KOTU=new Set(['Pasquale Pillitteri']);   // haber sitesi olmayan kaynaklar
function grupla(liste){
 const all=[...liste].filter(i=>!KOTU.has(i.s)).sort((a,b)=>a.p-b.p),df=new Map(),cl=[],ix=new Map();
 for(const i of all){i._=toks(i.t);for(const w of i._)df.set(w,(df.get(w)||0)+1)}
 const N=all.length,w=x=>Math.log(1+N/(df.get(x)||1));
 for(const i of all){
  const hit=new Map();for(const x of i._)for(const c of ix.get(x)||[])hit.set(c,(hit.get(c)||0)+1);
  let best,bs=0;const me=i._.reduce((a,x)=>a+w(x),0);
  for(const[c,n]of hit){if(n<2||i.p-c.last>14*36e5)continue;
   for(const o of c.it.slice(0,8)){let sh=0,k=0;for(const x of i._)if(o._.includes(x)){sh+=w(x);k++}
    if(k<3&&!(k===2&&Math.min(i._.length,o._.length)===2&&Math.max(i._.length,o._.length)<=4))continue;const s=sh/Math.min(me,o._.reduce((a,x)=>a+w(x),0));if(s>bs){bs=s;best=c}}}
  if(!best||bs<.5){best={it:[],last:0};cl.push(best)}
  best.it.push(i);best.last=i.p;for(const x of i._){if(!ix.has(x))ix.set(x,new Set());ix.get(x).add(best)}}
 for(const c of cl){
  const f=c.it[0];c.key=f.l;c.p=f.p;c.src=[...new Set(c.it.map(i=>i.s))];
  const kat=k=>c.it.some(i=>(i.k||'').includes(k));c.air=kat('hava')||AIR.test(low(f.t));c.yz=kat('yz')||YZ.test(low(f.t));c.tek=kat('tek')||TEK.test(low(f.t));c.gen=c.it.some(i=>!i.k);c.en=c.it.every(i=>i.e);c.tg=c.it.some(i=>i.tg);
  const main=c.it.find(i=>i.d&&!i.e&&!JUNK.test(low(i.t)))||c.it.find(i=>!i.e&&!JUNK.test(low(i.t)))||f;
  c.t=main.t;c.l=main.l;c.d=main.d&&low(main.d)!==low(main.t)?main.d:'';c.im=(c.it.find(i=>i.im)||{}).im;
  const txt=low(c.it.slice(0,6).map(i=>i.t).join(' ')),n=c.src.length,g=Math.min(...c.it.map(i=>i.g||99));
  let k=0;for(const[v,r]of KEY)if(r.test(low(main.t))||n>2&&r.test(txt)){k=v;break}
  const junk=c.it.filter(i=>JUNK.test(low(i.t))).length/c.it.length;
  let s=Math.min(6,(n-1)*1.3)+k+(g<=10?2:g<=25?1:0)-(junk>=.5?5:0);
  if(n<2)s=Math.min(s,4.9);else if(n<3)s=Math.min(s,7.9);   // tek/iki kaynak "kritik" olamaz
  if(n<2&&/\/(yerel-haberler|yerel-gundem)\//.test(f.l))s=Math.min(s,-3);   // tek kaynaklı ilçe haberleri akışı doldurmasın
  c.s=s;c.lv=lv(s);
  if(c.air){let a=0;for(const[v,q]of AK)if(q.test(txt)){a=v;break}c.inc=INC.test(txt);a=Math.max(k,a)+Math.min(6,(n-1)*1.3)-(junk>=.5||/hisse|borsa|hedef fiyat|bilet fiyat|kampanya/.test(txt)?4:0);c.as=n<2?Math.min(a,4.9):n<3?Math.min(a,7.9):a}
  if(c.tek||c.yz){let a=0;for(const[v,q]of TK)if(q.test(txt)){a=v;break}a+=Math.min(6,(n-1)*1.4)-(TJ.test(low(c.t))||junk>=.5?4:0);c.ts=n<2?Math.min(a,4.9):n<3?Math.min(a,7.9):a}
  c.hs=k+2.4*Math.log2(n)-(junk>=.5?9:0)}
 return cl}
// iki başlık aynı olayı mı anlatıyor?
function benzer(a,b){const x=toks(a),y=toks(b),k=x.filter(w=>y.includes(w)).length,m=Math.min(x.length,y.length);return k>=2&&k/m>=(m<=3?.66:.5)}

