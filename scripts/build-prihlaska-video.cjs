// Video a obrázky pro stránku /zivotopis/: public/video/zivotopis-matterhorn*.{mp4,webp} a public/img/prihlaska/*.
// Dokumenty ve videu skládá stejný kód jako zákazníkům (worker/prihlaska/dokumenty.ts), osoba je vymyšlená.
// Použití: node scripts/build-prihlaska-video.cjs [video|mobil|obrazky|snimky <čas> …]   (potřebuje Playwright, ffmpeg a pdftocairo)
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const KOREN = path.join(__dirname, '..');
const PUBLIC = path.join(KOREN, 'public');
// Na pozadí je skutečný záběr Matterhornu od jezera Stellisee u Zermattu, Videezy č. 44322, autor topntp. Licence Videezy Standard:
// i pro komerční weby, ale na stránce musí být odkaz „Free Stock footage by Videezy.com“ (je pod videem v src/pages/zivotopis/index.astro).
// https://www.videezy.com/nature/44322-matterhorn-mountain-view-in-switzerland
// Stáhnout ho jde jen ručně (tlačítko Free Download, 1,3 GB). Srovnaný záběr bez chvění kamery patří do proměnné ZABER.
const ZABER = process.env.ZABER ?? '/mnt/project-files/wayvya-plus/video-30-12/matterhorn.mp4';
// Záběr má 25 snímků za sekundu a běží skutečnou rychlostí. Video jich má 50, aby se plynule psalo a hýbalo, každý snímek jezera je v něm dvakrát.
// Smyčka jezera se za video zopakuje dvakrát, takže stačí 9 sekund záběru.
const FPS = 50;
const SMYCKA = 228;
const SNIMKU = SMYCKA * 4;
const DELKA = SNIMKU / FPS;
// Časy ve scéně jsou v původním tempu, video je přehrává takhle krát rychleji.
const TEMPO = 1.25;
/** Připraví snímky jezera. Začátek se prolne s koncem záběru, takže smyčka nemá skok. Výřez je takový, aby byl Matterhorn vidět mezi textem a životopisem. */
async function jezero(mobil) {
  if (!fs.existsSync(ZABER)) throw new Error(`Chybí záběr ${ZABER}, odkaz je nahoře v tomhle souboru.`);
  const slozka = fs.mkdtempSync(path.join(os.tmpdir(), 'jezero-'));
  const vyrez = mobil ? 'crop=1408:1760:1130:0,scale=1080:1350' : 'crop=3520:1980:0:60,scale=2560:1440';
  // Kamera obarvila oblohu do fialova. Barvy jsou srovnané na modrou a ztmavená je jen obloha, aby na ní šel číst bílý text. Sníh, skály a tráva zůstaly.
  const uprava = `${vyrez}:flags=lanczos,hqdn3d=1.5:1.5:6:6,format=gbrp10,colorbalance=rm=-.02:gm=.02:bm=-.03:gh=.01:bh=-.03,selectivecolor=correction_method=absolute:blues=.32 -.06 -.02 .42:cyans=.25 .1 -.02 .39,eq=saturation=.88`;
  await prikaz('ffmpeg', ['-y', '-loglevel', 'error', '-i', ZABER, '-filter_complex', `[0]${uprava},split[a][b];[a]trim=start_frame=0:end_frame=${SMYCKA},setpts=PTS-STARTPTS[z];[b]trim=start_frame=${SMYCKA}:end_frame=${SMYCKA + 31},setpts=PTS-STARTPTS[k];[z][k]blend=all_expr='if(lt(N,30),B*(1-N/30)+A*N/30,A)':eof_action=repeat[o]`, '-map', '[o]', '-fps_mode', 'passthrough', '-q:v', '2', path.join(slozka, '%04d.jpg')]);
  return slozka;
}
const JAZYKY = ['cs', 'de', 'fr', 'it', 'en'];

const OSOBA = {
  poz: 'obsluha', rod: 'z', jm: 'Jana Nováková', tel: '+420 700 000 000', em: 'jana.novakova@example.com', ul: 'Ukázková 1', psc: '602 00', mes: 'Brno', bz: 'cz', nar: '1996-03-14', ss: '',
  od: '2027-06-01', do: '', sez: 'leto', byt: 'hledam', stat: 'cz', pov: 'n', rid: 'b', foto: '1', bezFotky: false, um: [], pom: ['snidane', 'bar'], jaz: [{ k: 'de', u: 'A2' }, { k: 'en', u: 'B1' }],
  sk: 'vyuc', sko: 'obsluha', skn: '', skm: '', skz: 'cz', ska: '2012', skr: '2015', kur: ['barista'], poc: ['pokladna'], vol: [], pri: ['posudky'], hotel: 'Hotel Muster', obec: 'Zermatt', osl: 'z', kon: 'Muster', duv: ['hory', 'vracet'],
  p: [
    { t: 'obsluha', f: 'Restaurace Vzor', v: '80', m: 'rest', c: 'Brno', z: 'cz', a: '05.2024', b: '', u: [0, 1, 3], g: '' },
    { t: 'prodej', f: 'Obchod Vzor', v: '', m: 'obchod', c: 'Olomouc', z: 'cz', a: '09.2019', b: '04.2024', u: [0, 1, 2], g: '' },
  ],
};
// Místo fotky jen obrys, skutečného člověka v ukázce nemáme.
const FOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 90"><path fill="#d6dee8" d="M0 0h70v90H0z"/><g fill="#9aaabd"><ellipse cx="35" cy="37.5" rx="14.5" ry="16"/><path d="M7 90c2-21 14-31 28-31s26 10 28 31z"/></g></svg>')}`;

// Text, který se ve videu píše. Části s číslem letí na stejně očíslované místo v životopise.
const TEXT = [
  'Jmenuju se ', [0, 'Jana Nováková'], ', narodila jsem se ', [1, '14.\u00a03.\u00a01996'], '. Hledám práci jako ', [2, 'servírka'], ', nastoupit můžu ', [3, '1.\u00a06.\u00a02027'],
  '. Od května 2024 ', [4, 'dělám v\u00a0restauraci v\u00a0Brně'], ', ', [5, 'obsluhuju hosty a\u00a0vařím kávu'], '. Předtím jsem ', [6, 'prodávala v\u00a0obchodě'], '. Německy ', [7, 'se\u00a0domluvím'], ', anglicky ', [8, 'celkem dobře'], '. Mám ', [9, 'výuční\u00a0list'], '.',
];

// Šablony a barvy, které se ve videu vystřídají: číslo šablony a políčko palety se světlostí (prázdné = barva šablony). Poslední pak zůstane i dopisu.
const VZHLEDY = [[5, ''], [7, ''], [2, ''], [1, ''], [1, '6-50'], [1, '3-50']];

let typy, barvy;
async function dokumenty() {
  const esbuild = require(require.resolve('esbuild', { paths: [require.resolve('astro/package.json', { paths: [KOREN] })] }));
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'prihlaska-')), 'd.mjs');
  await esbuild.build({ entryPoints: [path.join(KOREN, 'worker/prihlaska/dokumenty.ts')], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
  const slovnik = out.replace('d.mjs', 's.mjs');
  await esbuild.build({ entryPoints: [path.join(KOREN, 'worker/prihlaska/slovnik.ts')], bundle: true, format: 'esm', platform: 'node', outfile: slovnik, logLevel: 'error' });
  const { zivotopis, dopis } = await import(pathToFileURL(out).href);
  const nacti = async (zdroj, n) => {
    const kam = out.replace('d.mjs', n);
    await esbuild.build({ entryPoints: [path.join(KOREN, zdroj)], bundle: true, format: 'esm', platform: 'node', outfile: kam, logLevel: 'error' });
    return import(pathToFileURL(kam).href);
  };
  typy = await nacti('src/scripts/prihlaska/typy.ts', 't.mjs');
  barvy = await nacti('src/scripts/prihlaska/barvy.ts', 'b.mjs');
  const { PRACE } = await import(pathToFileURL(slovnik).href);
  const pr = new Map(Object.entries(PRACE));
  return JAZYKY.map((_, j) => {
    const sablony = typy.SABLONY.map((_, v) => zivotopis(OSOBA, j, v, pr, true).replace('data-foto', `src="${FOTO}"`));
    // Dopisy se mezi šablonami liší jen písmem nadpisu, každý vzhled stačí jednou.
    const dopisy = new Map(typy.SABLONY.map((_, v) => [typy.PISMO_DOPISU[v], dopis(OSOBA, j, pr, true, [], v)]));
    return { sablony, dopisy, cv: sablony[0], do: dopis(OSOBA, j, pr, true) };
  });
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function scena(docs, mobil) {
  const [W, H] = mobil ? [1080, 1350] : [1600, 900];
  const obarvene = (html, [v, b]) => barvy.obarvi(html, barvy.odstiny(barvy.barvaSablony(v, b)));
  const posledni = VZHLEDY.at(-1);
  const pismena = TEXT.map((x) => (Array.isArray(x) ? `<b data-z="${x[0]}">${[...x[1]].map((c) => `<i>${esc(c)}</i>`).join('')}</b>` : [...x].map((c) => `<i>${esc(c)}</i>`).join(''))).join('');
  return `<!doctype html><html lang="cs"><meta charset="utf-8"><link rel="stylesheet" href="/cv.css"><style>
@font-face{font-family:Satoshi;src:url(/fonts/Satoshi-Variable.woff2);font-weight:300 900}
@font-face{font-family:Switzer;src:url(/fonts/Switzer-Variable.woff2);font-weight:100 900}
*{box-sizing:border-box}html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#0f1f30;color:#fff;font-family:Satoshi;-webkit-font-smoothing:antialiased}
#pozadi{position:absolute;inset:0;width:100%;height:100%}#vse{position:absolute;inset:0}
#karta{position:absolute;${mobil ? 'left:60px;top:112px;width:970px;font-size:37px' : 'left:84px;top:96px;width:660px;font-size:28px'};line-height:1.6;font-weight:600;color:#fff;white-space:nowrap}
#karta i{font-style:normal}#karta b{font-weight:600;border-radius:7px;padding:2px 5px;margin:0 -5px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.pap{position:absolute;transform-origin:0 0;border-radius:8px;overflow:hidden;background:#fff;width:794px;height:1123px;box-shadow:0 2px 6px rgba(2,19,37,.25),0 24px 60px -10px rgba(2,19,37,.5)}
.pap>div{position:absolute;inset:0}
.let{position:absolute;white-space:nowrap;padding:0;border-radius:9px;height:1.24em;overflow:hidden;background:#fff;color:#021325;font-weight:600;font-size:${mobil ? 32 : 25}px;box-shadow:0 12px 30px -8px rgba(0,0,0,.5);transform-origin:50% 50%}
.let span{position:absolute;left:6px;top:0;line-height:1.24em}
#slovo{position:absolute;${mobil ? 'left:58px;top:108px;font-size:128px' : 'left:80px;top:100px;font-size:138px'};font-family:Switzer;font-weight:650;letter-spacing:-.045em;line-height:1;color:#fff}
#slovo span{position:absolute;left:0;top:0;white-space:nowrap}
#tl{position:absolute;${mobil ? 'left:60px;top:266px;font-size:36px;height:104px;padding:0 50px 0 42px' : 'left:84px;top:262px;font-size:28px;height:80px;padding:0 40px 0 32px'};border-radius:99px;overflow:hidden;background:#fff;color:#021325;font-weight:650;white-space:nowrap}
#tl .pruh{position:absolute;inset:0;background:#b9cbe0;transform-origin:0 0}
#tl svg{position:absolute;top:50%;width:1.15em;height:1.15em;margin-top:-.575em;fill:none;stroke:#021325;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
#tl span{position:absolute;top:0;line-height:${mobil ? 104 : 80}px;margin-left:1.6em}
#pal{position:absolute;${mobil ? 'left:60px;top:270px;width:640px;border-radius:24px' : 'left:84px;top:266px;width:520px;border-radius:20px'};display:grid;grid-template-columns:repeat(8,1fr);gap:4px;overflow:hidden}
#pal i{position:relative;height:${mobil ? 74 : 60}px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}
#pal i::after{content:"";position:absolute;inset:50% auto auto 50%;width:20px;height:20px;margin:-10px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px #021325;transform:scale(var(--k,0))}
#mys{position:absolute;width:${mobil ? 54 : 40}px}
.pop{position:absolute;${mobil ? 'left:60px;top:46px;font-size:34px' : 'left:84px;top:50px;font-size:24px'};font-weight:600;color:#fff;white-space:nowrap}
</style><body><img id="pozadi" alt=""><div id="vse">
<div class="pap" id="dop"><div>${obarvene(docs[1].dopisy.get(typy.PISMO_DOPISU[posledni[0]]), posledni)}</div></div>
<div class="pap" id="cv">${docs.map((d, j) => `<div data-j="${j}">${d.cv}</div>`).join('')}${VZHLEDY.map((x, i) => `<div data-j="${docs.length + i}">${obarvene(docs[1].sablony[x[0]], x)}</div>`).join('')}</div>
<div id="karta">${pismena}</div>
<div id="slovo">${['Německy', 'Francouzsky', 'Italsky', 'Anglicky', `${typy.SABLONY.length} šablon`, `${barvy.PALETA.length} barev`, 'Hotovo'].map((s) => `<span>${s}</span>`).join('')}</div>
<div id="pal">${barvy.PALETA.map(([, h]) => `<i style="background:${h}"></i>`).join('')}</div>
<div id="tl"><div class="pruh"></div><svg viewBox="0 0 24 24"><path class="sip" d="M12 3v12M6.8 10.2 12 15.4l5.2-5.2"/><path class="dno" d="M4 20.5h16"/><path class="haj" d="M4.5 12.8l5 5L19.8 7" pathLength="1" stroke-dasharray="1"/></svg><span>Stáhnout PDF</span><span>Staženo</span></div><svg id="mys" viewBox="0 0 24 24"><path d="M5 2.5v17l4.6-4.3 2.9 6.6 3-1.3-2.9-6.5h6.2z" fill="#021325" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>
${['Napíšeš o sobě česky', 'Systém to rozdělí do životopisu', 'Vybereš jazyk', 'Vybereš šablonu a barvu', 'Stáhneš a pošleš'].map((s) => `<div class="pop">${s}</div>`).join('')}</div>
<script>
const MOBIL=${mobil},W=${W},H=${H},D=${DELKA * TEMPO};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const c01=x=>Math.max(0,Math.min(1,x)),p=(t,a,b)=>c01((t-a)/(b-a)),e=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,o=x=>1-Math.pow(1-x,3),mix=(a,b,k)=>a+(b-a)*k;
let pismena,slovoOd,casti,cile,kusy,slova,popisky;
// Psaní s náhodnými písmeny jako na anduril.com, bez kurzoru. Text jde slovo po slovu: slovo naskočí s náhodnými písmeny, ta se srovnají a mezitím naskočí další.
const OCAS=5,ABC='bcdfghjklmnpqrstvwxz',nah=(i,t)=>{const x=Math.sin(i*127.1+Math.floor(t*14)*311.7)*43758.5453;return x-Math.floor(x)};
const znak=(z,i,celo,t,slovo=i+1e-6,ocas=OCAS)=>{if(slovo>celo)return '';if(i<celo-ocas||/\\s/.test(z))return z;const n=nah(i,t);if(/\\d/.test(z))return String(Math.floor(n*10));if(!/\\p{L}/u.test(z))return z;const q=ABC[Math.floor(n*ABC.length)];return z===z.toLowerCase()?q:q.toUpperCase()};
const napis=(el,t,od,po,tam,ven)=>{const c=Math.min((t-od)*tam,(po-t)*ven);el.textContent=[...el.dataset.s].map((z,i)=>znak(z,i,c,t)).join('')};
const zacatky=pismena=>{let w=0;return pismena.map((z,i)=>{if(/\\s/.test(z)){w=i+1;return i}return w})};
window.priprav=async()=>{
  await document.fonts.ready;await Promise.all(['400 20px "CV Serif"','400 13px "CV Inter"','650 13px "CV Inter"','600 20px Satoshi','650 90px Switzer'].map(f=>document.fonts.load(f,'Žř')));
  // Stejné zvětšení krátké stránky jako v src/scripts/prihlaska/velikost.ts.
  for(const l of $$('.pap>div')){const v=l.firstElementChild;let k=v.classList.contains('do')?1:.86;for(;k<1.6;k+=.02){v.style.width=794*k+'px';v.style.height='auto';if(v.scrollHeight<=1123*k+.5)break}v.style.height=1123*k+'px';v.style.transform='scale('+1/k+')'}
  const de=$('[data-j="1"]'),r=[...de.querySelectorAll('.r')],q=s=>[...de.querySelectorAll(s)];
  const dd=q('header dd'),fk=q('.fk dd'),jz=q('.c-jaz dd');
  cile=[[q('h4')[0],dd[0],dd[1]],[dd[3]],[q('.ro')[0]],[fk[0]],[r[0].children[0],r[0].querySelector('b'),r[0].querySelector('.m')],[r[0].querySelector('ul')],[r[1].children[0],...r[1].children[1].children],[jz[1]],[jz[2]],[r[2].children[0],...r[2].children[1].children]];
  const nem=['Jana Nováková','14.03.1996','Servicemitarbeiterin','ab 01.06.2027','Servicemitarbeiterin, Restaurant','Bedienung der Gäste','Verkäuferin','A2','B1',r[2].querySelector('b').textContent];
  const zbyle=[q('.pr')[0],dd[2],...fk.slice(1),jz[0],...q('.c-dalsi dd')];zbyle.forEach((x,i)=>{x.dataset.zb=1});
  // Text se zalomí podle šířky a pak už zůstane po řádcích, náhodná písmena by konce řádků posouvala.
  const kar=$('#karta');kar.style.whiteSpace='normal';const radky=[];let y=-99;
  for(const z of $$('#karta i')){const q=z.getBoundingClientRect().top;if(q>y+10){radky.push([]);y=q}z.dataset.s=z.textContent;radky.at(-1).push(z)}
  pismena=radky.flat();slovoOd=zacatky(pismena.map(z=>z.dataset.s));radky.slice(1).forEach(r=>r[0].before(document.createElement('br')));kar.style.whiteSpace='';
  slova=$$('#slovo span');popisky=$$('.pop');[...slova,...popisky].forEach(x=>x.dataset.s=x.textContent);
  casti=$$('#karta b').map(b=>b);
  kusy=casti.map((b,i)=>{const d=document.createElement('div');d.className='let';d.innerHTML='<span></span><span></span>';const [x,y]=d.children;x.textContent=b.textContent;y.textContent=nem[i];$('#vse').insertBefore(d,$('#slovo'));d.zac=x.offsetWidth+12;d.sir=y.offsetWidth+12;return d});
};
const PSANI=[.35,5.3],DOBEH=9,LET=5.5,KROK=.47,DOBA=.95,JAZ=11.2,SAB=15,KON=19;
window.snimek=async(t,v)=>{
  const poz=$('#pozadi'),cil2='/jezero/'+String(v+1).padStart(4,'0')+'.jpg';if(!poz.src.endsWith(cil2)){poz.src=cil2;await poz.decode()}
  // psaní
  {const N=pismena.length+DOBEH,c=Math.min(p(t,...PSANI)*N,(JAZ-.05-t)*N/.5)-1e-3;pismena.forEach((z,i)=>{const x=znak(z.dataset.s,i,c,t,slovoOd[i],DOBEH);if(z.textContent!==x)z.textContent=x})}
  const posuv=MOBIL?e(p(t,LET+3.1*KROK,LET+3.1*KROK+1.1)):0;
  const pryc=p(t,JAZ-.5,JAZ-.3);$('#karta').style.opacity=t<JAZ?1:0;
  // papír
  const nahoru=o(p(t,4.5,5.6)),posun=e(p(t,JAZ-.3,JAZ+.5)),kon=e(p(t,KON,KON+.9));
  const a=MOBIL?{x:mix(110,170,posuv),y:mix(680,500,posuv),s:mix(860,740,posuv)/794}:{x:930,y:46,s:640/794},b=MOBIL?{x:130,y:330,s:820/794}:{x:940,y:54,s:560/794},z=MOBIL?{x:330,y:470,s:700/794}:{x:1070,y:80,s:500/794};
  let x=mix(mix(a.x,b.x,posun),z.x,kon),y=mix(mix(a.y,b.y,posun)+(MOBIL?130*e(p(t,SAB+1.7,SAB+2.2)):0),z.y,kon)+(1-nahoru)*(H*.95),s=mix(mix(a.s,b.s,posun),z.s,kon);
  $('#cv').style.transform='translate('+x+'px,'+y+'px) scale('+s+')';
  const dx=MOBIL?mix(330,60,kon):mix(1070,860,kon),dy=MOBIL?mix(470,560,kon):mix(80,150,kon),ds=z.s;
  const dop=$('#dop');dop.style.opacity=kon>0?1:0;dop.style.transform='translate('+dx+'px,'+dy+'px) scale('+ds+')';dop.style.zIndex=kon>.5?2:0;
  // jazyky
  const zm=[JAZ,JAZ+1.05,JAZ+1.95,JAZ+2.85,SAB,SAB+.6,SAB+1.2,SAB+1.8,SAB+2.7,SAB+3.35],poradi=[1,2,3,4,5,6,7,8,9,10];let kt=0;zm.forEach((q,i)=>{if(t>=q)kt=i});
  $$('#cv>div').forEach(d=>{const j=+d.dataset.j,ted=poradi[kt],min=kt?poradi[kt-1]:1,k=kt?p(t,zm[kt],zm[kt]+.22):1;d.style.opacity=j===ted?(j===min?1:k):j===min?1:0;d.style.zIndex=j===ted?2:1});
  {const sz=[...zm.slice(0,5),SAB+1.9,KON,99];slova.forEach((w,i)=>napis(w,t,sz[i]+.08,sz[i+1]+.06,40,75))}
  // políčka
  const de=$('[data-j="1"]');
  casti.forEach((el,i)=>{
    const od=LET+i*KROK,q=e(p(t,od,od+DOBA)),hot=t>=od+DOBA-.06,zv=p(t,od-.18,od);el.style.background='rgba(159,182,209,'+(.34*zv*(1-pryc))+')';
    const k=kusy[i],r=el.getClientRects()[0],c=cile[i][0].tagName==='H4'?cile[i][0]:cile[i].length>1?cile[i][1]:cile[i][0],rr=document.createRange();rr.selectNodeContents(c);const g=rr.getClientRects()[0]??c.getBoundingClientRect();
    // Štítek přijede zprava z prázdné části svého řádku, takže nezakrývá český text, názvy políček ani jiné řádky. Na konci má přesně velikost řádku.
    const pis=parseFloat(getComputedStyle(k).fontSize),sc1=parseFloat(getComputedStyle(c).fontSize)*c.getBoundingClientRect().height/c.offsetHeight/pis,sc=mix(1.03,1,q)*sc1;
    const kw=mix(k.zac,k.sir,p(q,.42,.58)),kh=1.24*pis,cil=g.left-6*sc1,x0=cil+(MOBIL?120:100),cy=g.top+g.height/2;
    k.style.width=kw+'px';k.style.transform='translate('+(mix(x0,cil,q)+kw*(sc-1)/2)+'px,'+(cy-kh/2)+'px) scale('+sc+')';k.style.opacity=t<od||hot&&t>od+DOBA+.12?0:Math.min(p(t,od+.1,od+.3),1-p(t,od+DOBA-.08,od+DOBA+.1));
    k.children[0].style.opacity=1-p(q,.42,.58);k.children[1].style.opacity=p(q,.42,.58);k.style.zIndex=5;
    const v=t<LET-1?0:p(t,od+DOBA-.1,od+DOBA+.08),zar=1-p(t,od+DOBA,od+DOBA+.9);
    cile[i].forEach(c=>{c.style.opacity=v;c.style.boxShadow=v&&zar?'0 0 0 4px rgba(159,182,209,'+.45*zar+')':'';c.style.background=v&&zar?'rgba(159,182,209,'+.45*zar+')':'';c.style.borderRadius='3px'});
  });
  const konecLetu=LET+casti.length*KROK+DOBA-.4;de.querySelectorAll('[data-zb]').forEach(q=>q.style.opacity=p(t,konecLetu-.3,konecLetu));
  // paleta: kurzor vybere dvě barvy za sebou
  const pal=$('#pal'),pol=pal.children,BA=${JSON.stringify(VZHLEDY.slice(-2).map(([, b]) => parseInt(b, 10)))},kliky=[SAB+2.7,SAB+3.35],pq=o(p(t,SAB+1.85,SAB+2.25));
  pal.style.opacity=pq*(1-p(t,KON-.05,KON+.25));pal.style.transform='translateY('+(1-pq)*24+'px)';
  [...pol].forEach((x,i)=>x.style.setProperty('--k',i===BA[0]?p(t,kliky[0],kliky[0]+.12)*(1-p(t,kliky[1],kliky[1]+.12)):i===BA[1]?p(t,kliky[1],kliky[1]+.12):0));
  // stažení
  const tl=$('#tl'),q=o(p(t,KON+.4,KON+.9)),kl=t>KON+1.8&&t<KON+1.96,hot=KON+2.55,zmena=e(p(t,hot,hot+.35)),[t1,t2]=tl.querySelectorAll('span'),mez=MOBIL?92:72;
  tl.style.opacity=q;tl.style.transform='translateY('+(1-q)*30+'px) scale('+(kl?.95:1)+')';tl.style.width=mix(t1.offsetWidth,t2.offsetWidth,zmena)+1.6*(MOBIL?36:28)+mez+'px';
  tl.querySelector('.pruh').style.transform='scaleX('+e(p(t,KON+1.9,hot))+')';
  t1.style.opacity=1-p(t,hot,hot+.15);t2.style.opacity=p(t,hot+.12,hot+.32);
  const pad=p(t,KON+1.9,hot);tl.querySelector('.sip').style.transform='translateY('+(pad>0&&pad<1?-2.6*Math.abs(Math.sin(pad*Math.PI*2)):0)+'px)';
  tl.querySelector('.sip').style.opacity=tl.querySelector('.dno').style.opacity=1-p(t,hot,hot+.12);
  const haj=tl.querySelector('.haj');haj.style.opacity=t>hot+.1?1:0;haj.style.strokeDashoffset=1-o(p(t,hot+.1,hot+.45));
  const mq=e(p(t,KON+.8,KON+1.7)),tr=MOBIL?[60,266]:[84,262],m=$('#mys'),na=i=>{const f=pol[BA[i]];return [pal.offsetLeft+f.offsetLeft+f.offsetWidth*.62,pal.offsetTop+f.offsetTop+f.offsetHeight*.6]},m1=na(0),m2=na(1),q1=e(p(t,SAB+2,SAB+2.6)),q2=e(p(t,SAB+2.85,SAB+3.25)),klb=kliky.some(q=>t>q-.05&&t<q+.1);
  const mx=i=>mix(mix(mix((MOBIL?[760,620]:[660,560])[i],m1[i],q1),m2[i],q2),tr[i]+(MOBIL?[300,66]:[228,50])[i],mq);
  m.style.opacity=p(t,SAB+2,SAB+2.2)*(1-p(t,hot,hot+.25));m.style.left=mx(0)+'px';m.style.top=mx(1)+'px';m.style.transform='scale('+(kl||klb?.88:1)+')';m.style.zIndex=6;tl.style.zIndex=5;
  const pz=[.2,LET-.2,JAZ,SAB,KON+.2,99];popisky.forEach((w,i)=>{w.style.zIndex=6;napis(w,t,pz[i],pz[i+1],40,90)});$('#cv').style.zIndex=1;
  $('#vse').style.opacity=Math.min(p(t,0,.35),1-p(t,D-.45,D-.04));
};
</script></body></html>`;
}

const TYPY = { '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.css': 'text/css', '.jpg': 'image/jpeg' };
async function stranka(browser, html, [w, h], meritko = 1, jezeroVe = '') {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: meritko });
  page.on('pageerror', (e) => { throw e; });
  await page.route('**/*', (r) => {
    const u = new URL(r.request().url()).pathname;
    if (u === '/') return r.fulfill({ contentType: 'text/html', body: html });
    const f = u.startsWith('/jezero/') ? path.join(jezeroVe, path.basename(u)) : u === '/cv.css' ? path.join(KOREN, 'src/styles/zivotopis.css') : path.join(PUBLIC, u);
    return fs.existsSync(f) ? r.fulfill({ contentType: TYPY[path.extname(f)] ?? 'application/octet-stream', body: fs.readFileSync(f) }) : r.abort();
  });
  await page.goto('http://scena.local/');
  return page;
}

async function video(browser, docs, mobil) {
  const rozmer = mobil ? [1080, 1350] : [1600, 900];
  const html = scena(docs, mobil);
  const pocet = SNIMKU;
  const slozka = fs.mkdtempSync(path.join(os.tmpdir(), 'snimky-'));
  const jezeroVe = await jezero(mobil);
  await Promise.all([0, 1, 2].map(async (v) => {
    const page = await stranka(browser, html, rozmer, mobil ? 1 : 1.6, jezeroVe);
    await page.evaluate(() => window.priprav());
    for (let i = v; i < pocet; i += 3) {
      await page.evaluate(([t, v]) => window.snimek(t, v), [(i / FPS) * TEMPO, Math.floor(i / 2) % SMYCKA]);
      await page.screenshot({ path: path.join(slozka, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
    }
    await page.close();
  }));
  const jmeno = path.join(PUBLIC, 'video', mobil ? 'zivotopis-matterhorn-m' : 'zivotopis-matterhorn');
  // Každé zařízení si vybere v src/pages/zivotopis/index.astro: AV1 je menší, H.264 přehraje všechno. Na počítači je navíc menší rozměr pro běžné obrazovky.
  for (const [pripona, sirka] of mobil ? [['', 0]] : [['', 0], ['-s', 1600]]) {
    const vstup = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(slozka, '%04d.jpg'), ...(sirka ? ['-vf', `scale=${sirka}:-2:flags=lanczos`] : []), '-an', '-movflags', '+faststart'];
    await prikaz('ffmpeg', [...vstup, '-c:v', 'libx264', '-preset', 'slower', '-crf', mobil || sirka ? '28' : '31', '-pix_fmt', 'yuv420p', `${jmeno}${pripona}.h264.mp4`]);
    await prikaz('ffmpeg', [...vstup, '-c:v', 'libsvtav1', '-preset', '4', '-crf', mobil || sirka ? '52' : '55', '-g', '300', '-pix_fmt', 'yuv420p', '-svtav1-params', 'tune=0', `${jmeno}${pripona}.av1.mp4`]);
  }
  // Před spuštěním je vidět první snímek (-0) a video na něj naváže. Komu se samo nespustí, má tam rozdělený text (-1).
  for (const [k, t] of [[0, 0], [1, 8.6]]) await prikaz('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(slozka, `${String(Math.round((t / TEMPO) * FPS)).padStart(4, '0')}.jpg`), ...(mobil ? [] : ['-vf', 'scale=1920:-2:flags=lanczos']), '-quality', '80', `${jmeno}-${k}.webp`]);
  if (process.env.NECHAT) console.log(slozka);
  else fs.rmSync(slozka, { recursive: true });
  fs.rmSync(jezeroVe, { recursive: true });
}
const prikaz = (p, a) => new Promise((ok, ne) => spawn(p, a, { stdio: 'inherit' }).on('exit', (k) => (k ? ne(new Error(`${p}: ${k}`)) : ok())));

const PISMA_CV = ['400 20px "CV Serif"', '400 13px "CV Inter"', '650 13px "CV Inter"', '400 13px "CV Archivo"', '700 13px "CV Archivo"'];
async function obrazky(browser, docs) {
  const page = await stranka(browser, '<!doctype html><link rel="stylesheet" href="/cv.css"><body style="margin:0"><div id="l" style="position:relative;width:794px;height:1123px;overflow:hidden"></div>', [794, 1123], 1000 / 794);
  const { optimize } = await import('svgo');
  const cil = (n) => path.join(PUBLIC, 'img/prihlaska', n);
  const vloz = (html) => page.evaluate(async ([html, pisma]) => {
    const l = document.getElementById('l');
    l.innerHTML = html;
    await Promise.all([...pisma.map((f) => document.fonts.load(f, 'Žř')), ...[...l.querySelectorAll('img')].map((i) => i.decode())]);
    const v = l.firstElementChild;
    let k = v.classList.contains('do') ? 1 : 0.86;
    for (; k < 1.6; k += 0.02) { v.style.width = `${794 * k}px`; v.style.height = 'auto'; if (v.scrollHeight <= 1123 * k + 0.5) break; }
    v.style.height = `${1123 * k}px`;
    v.style.transform = `scale(${1 / k})`;
  }, [html, PISMA_CV]);
  const snimek = async (jmeno, sirka) => {
    const png = path.join(os.tmpdir(), `p-${jmeno}.png`);
    await page.screenshot({ path: png });
    await prikaz('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, ...(sirka ? ['-vf', `scale=${sirka}:-2:flags=lanczos`] : []), '-quality', '82', cil(`${jmeno}.webp`)]);
    fs.unlinkSync(png);
  };
  // Ukázka na stránce mění barvu v prohlížeči: SVG s písmem v křivkách a se značkami místo barev šablony.
  const ZNACKY = Object.keys(barvy.odstiny([0, 50]));
  await page.addStyleTag({ content: `.cv.znacky { ${ZNACKY.map((z, i) => `--${z}: rgb(255, 0, ${(i + 1) * 10})`).join('; ')} } @page { size: 794px 1123px; margin: 0 }` });
  const vektor = async (html, jmeno, presnost = 2) => {
    await vloz(html.replace('class="cv ', 'class="cv znacky '));
    const pdf = path.join(os.tmpdir(), `p-${jmeno}.pdf`);
    await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, pageRanges: '1' });
    const svg = cil(`${jmeno}.svg`);
    await prikaz('pdftocairo', ['-svg', pdf, svg]);
    fs.unlinkSync(pdf);
    const obsah = fs.readFileSync(svg, 'utf8').replace(/rgb\(([\d.]+)%, ([\d.]+)%, ([\d.]+)%\)/g, (_, ...x) => {
      const [r, g, b] = x.slice(0, 3).map((v) => Math.round(Number(v) * 2.55));
      const z = r === 255 && g === 0 && ZNACKY[Math.round(b / 10) - 1];
      return z ? `{${z}}` : `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    });
    fs.writeFileSync(svg, optimize(obsah, { multipass: true, floatPrecision: presnost, plugins: ['preset-default'] }).data);
  };
  // m-<šablona> do výběru: webp v barvě šablony a hrubší SVG na přebarvení. v-<šablona>-<jazyk> a v-dopis-<písmo>-<jazyk> do ukázky, prvni-* jako první obrázek.
  const sVychozi = (html, v) => barvy.obarvi(html, barvy.odstiny(barvy.barvaSablony(v, '')));
  for (const [v, html] of docs[1].sablony.entries()) { await vloz(sVychozi(html, v)); await snimek(`m-${v}`, 300); await vektor(html, `m-${v}`, 1); }
  await vloz(sVychozi(docs[1].cv, 0)); await snimek('prvni-cv');
  await vloz(sVychozi(docs[1].do, 0)); await snimek('prvni-dopis');
  for (const [j, d] of docs.entries()) {
    for (const [v, html] of d.sablony.entries()) await vektor(html, `v-${v}-${JAZYKY[j]}`);
    for (const [pismo, html] of d.dopisy) await vektor(html, `v-dopis-${pismo}-${JAZYKY[j]}`);
  }
}

(async () => {
  const [co = 'vse', ...casy] = process.argv.slice(2);
  const docs = await dokumenty();
  for (const s of ['video', 'img/prihlaska']) fs.mkdirSync(path.join(PUBLIC, s), { recursive: true });
  const browser = await chromium.launch();
  if (co === 'snimky') {
    for (const mobil of [false, true]) {
      const page = await stranka(browser, scena(docs, mobil), mobil ? [1080, 1350] : [1600, 900], 1, await jezero(mobil));
      await page.evaluate(() => window.priprav());
      for (const t of casy) { await page.evaluate(([x, v]) => window.snimek(x, v), [Number(t), Math.floor((Number(t) / TEMPO) * FPS / 2) % SMYCKA]); await page.screenshot({ path: path.join(os.tmpdir(), `snimek-${mobil ? 'm' : 'd'}-${t}.jpg`), type: 'jpeg' }); }
    }
  }
  if (co === 'vse' || co === 'obrazky') await obrazky(browser, docs);
  if (co === 'vse' || co === 'video') await video(browser, docs, false);
  if (co === 'vse' || co === 'mobil') await video(browser, docs, true);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
