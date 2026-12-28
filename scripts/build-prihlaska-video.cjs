// Video a obrázky pro stránku /zivotopis/: public/video/zivotopis-zermatt*.{mp4,webp} a public/img/prihlaska/*.webp.
// Dokumenty ve videu skládá stejný kód jako zákazníkům (worker/prihlaska/dokumenty.ts), osoba je vymyšlená.
// Použití: node scripts/build-prihlaska-video.cjs [video|mobil|obrazky|snimky <čas> …]   (potřebuje Playwright a ffmpeg)
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const KOREN = path.join(__dirname, '..');
const PUBLIC = path.join(KOREN, 'public');
const FPS = 25;
const DELKA = 19;
// Večerní Zermatt, vlastní obrázek z Blenderu nad daty swisstopo (na stránce musí být „© swisstopo“).
const ZERMATT = `data:image/jpeg;base64,${fs.readFileSync(path.join(__dirname, 'zivotopis-zermatt.jpg'), 'base64')}`;
const JAZYKY = ['cs', 'de', 'fr', 'it', 'en'];

const OSOBA = {
  poz: 'obsluha', rod: 'z', jm: 'Jana Nováková', tel: '+420 700 000 000', em: 'jana.novakova@example.com', ul: 'Ukázková 1', psc: '602 00', mes: 'Brno', bz: 'cz', nar: '1996-03-14', ss: '',
  od: '2027-06-01', do: '', sez: 'leto', byt: 'hledam', stat: 'cz', pov: 'n', rid: 'b', foto: '1', bezFotky: false, um: [], pom: ['snidane', 'bar'], de: 'A2', en: 'B1', fr: '', it: '',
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

async function dokumenty() {
  const esbuild = require(require.resolve('esbuild', { paths: [require.resolve('astro/package.json', { paths: [KOREN] })] }));
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'prihlaska-')), 'd.mjs');
  await esbuild.build({ entryPoints: [path.join(KOREN, 'worker/prihlaska/dokumenty.ts')], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
  const slovnik = out.replace('d.mjs', 's.mjs');
  await esbuild.build({ entryPoints: [path.join(KOREN, 'worker/prihlaska/slovnik.ts')], bundle: true, format: 'esm', platform: 'node', outfile: slovnik, logLevel: 'error' });
  const { zivotopis, dopis } = await import(pathToFileURL(out).href);
  const { PRACE } = await import(pathToFileURL(slovnik).href);
  const pr = new Map(Object.entries(PRACE));
  return JAZYKY.map((_, j) => {
    const sablony = [0, 1, 2, 3, 4].map((v) => zivotopis(OSOBA, j, v, pr, true).replace('data-foto', `src="${FOTO}"`));
    return { sablony, cv: sablony[0], do: dopis(OSOBA, j, pr, true) };
  });
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function scena(docs, mobil) {
  const [W, H] = mobil ? [1080, 1350] : [1600, 900];
  const pismena = TEXT.map((x) => (Array.isArray(x) ? `<b data-z="${x[0]}">${[...x[1]].map((c) => `<i>${esc(c)}</i>`).join('')}</b>` : [...x].map((c) => `<i>${esc(c)}</i>`).join(''))).join('');
  return `<!doctype html><html lang="cs"><meta charset="utf-8"><link rel="stylesheet" href="/cv.css"><style>
@font-face{font-family:Satoshi;src:url(/fonts/Satoshi-Variable.woff2);font-weight:300 900}
@font-face{font-family:Switzer;src:url(/fonts/Switzer-Variable.woff2);font-weight:100 900}
*{box-sizing:border-box}html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#0f1f30;color:#fff;font-family:Satoshi;-webkit-font-smoothing:antialiased}
#pozadi,#zav{background:url(${ZERMATT}) 30% 0/cover no-repeat}#pozadi{position:absolute;inset:0 0 ${mobil ? 146 : 0}px}
#karta{position:absolute;${mobil ? 'left:36px;top:40px;width:1008px;padding:22px 30px;font-size:36px' : 'left:60px;top:140px;width:688px;padding:28px 30px;font-size:31px'};line-height:1.62;font-weight:500;background:#021325;border-radius:28px}
#karta i{font-style:normal}#karta b{font-weight:500;border-radius:7px;padding:2px 5px;margin:0 -5px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
#kur{position:absolute;width:3px;height:1.2em;background:#fff;border-radius:2px}
.pap{position:absolute;transform-origin:0 0;border-radius:8px;overflow:hidden;background:#fff;width:794px;height:1123px;box-shadow:0 2px 6px rgba(2,19,37,.25),0 24px 60px -10px rgba(2,19,37,.5)}
.pap>div{position:absolute;inset:0}
.let{position:absolute;white-space:nowrap;padding:0;border-radius:9px;height:1.5em;overflow:hidden;background:#fff;color:#021325;font-weight:600;font-size:${mobil ? 32 : 25}px;box-shadow:0 12px 30px -8px rgba(0,0,0,.5);transform-origin:50% 50%}
.let span{position:absolute;left:6px;top:0;line-height:1.5em}
#slovo{position:absolute;${mobil ? 'left:60px;top:76px;font-size:128px' : 'left:84px;top:92px;font-size:138px'};font-family:Switzer;font-weight:650;letter-spacing:-.045em;line-height:1;color:#021325}
#slovo span{position:absolute;left:0;top:0;white-space:nowrap}
#tl{position:absolute;${mobil ? 'left:60px;top:240px;font-size:36px;padding:26px 48px' : 'left:92px;top:268px;font-size:28px;padding:20px 38px'};border-radius:99px;background:#fff;color:#021325;font-weight:700;white-space:nowrap}
#mys{position:absolute;width:${mobil ? 54 : 40}px}
.pop{position:absolute;${mobil ? 'left:60px;bottom:52px;font-size:34px' : 'left:60px;bottom:52px;font-size:25px;padding:12px 26px;border-radius:99px;background:#021325'};font-weight:600;white-space:nowrap}
#stin{position:absolute;left:0;right:0;bottom:0;height:${mobil ? 146 : 0}px;background:#021325}
#zav{position:absolute;inset:0 0 ${mobil ? 146 : 0}px}
</style><body><div id="pozadi"></div>
<div class="pap" id="dop"><div>${docs[1].do}</div></div>
<div class="pap" id="cv">${docs.map((d, j) => `<div data-j="${j}">${d.cv}</div>`).join('')}</div>
<div id="karta">${pismena}</div><div id="kur"></div><div id="stin"></div>
<div id="slovo">${['Německy', 'Francouzsky', 'Italsky', 'Anglicky', 'Hotovo'].map((s) => `<span>${s}</span>`).join('')}</div>
<div id="tl">Stáhnout PDF</div><svg id="mys" viewBox="0 0 24 24"><path d="M5 2.5v17l4.6-4.3 2.9 6.6 3-1.3-2.9-6.5h6.2z" fill="#021325" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>
${['Napíšeš o sobě česky', 'Systém to rozdělí do životopisu', 'Vybereš jazyk', 'Stáhneš a pošleš'].map((s) => `<div class="pop">${s}</div>`).join('')}<div id="zav"></div>
<script>
const MOBIL=${mobil},W=${W},H=${H},D=${DELKA};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const c01=x=>Math.max(0,Math.min(1,x)),p=(t,a,b)=>c01((t-a)/(b-a)),e=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,o=x=>1-Math.pow(1-x,3),mix=(a,b,k)=>a+(b-a)*k;
let znaky,casti,cile,kusy;
window.priprav=async()=>{
  await document.fonts.ready;await Promise.all(['400 20px "CV Serif"','400 13px "CV Inter"','650 13px "CV Inter"','600 20px Satoshi','650 90px Switzer'].map(f=>document.fonts.load(f,'Žř')));
  // Stejné zvětšení krátké stránky jako v src/scripts/prihlaska/velikost.ts.
  for(const l of $$('.pap>div')){const v=l.firstElementChild;let k=v.classList.contains('do')?1:.86;for(;k<1.6;k+=.02){v.style.width=794*k+'px';v.style.height='auto';if(v.scrollHeight<=1123*k+.5)break}v.style.height=1123*k+'px';v.style.transform='scale('+1/k+')'}
  const de=$('[data-j="1"]'),r=[...de.querySelectorAll('.r')],q=s=>[...de.querySelectorAll(s)];
  const dd=q('header dd'),fk=q('.fk dd'),jz=q('.c-jaz dd');
  cile=[[q('h4')[0],dd[0],dd[1]],[dd[3]],[q('.ro')[0]],[fk[0]],[r[0].children[0],r[0].querySelector('b'),r[0].querySelector('.m')],[r[0].querySelector('ul')],[r[1].children[0],...r[1].children[1].children],[jz[1]],[jz[2]],[r[2].children[0],...r[2].children[1].children]];
  const nem=['Jana Nováková','14.03.1996','Servicemitarbeiterin','ab 01.06.2027','Servicemitarbeiterin, Restaurant','Bedienung der Gäste','Verkäuferin','A2','B1',r[2].querySelector('b').textContent];
  const zbyle=[q('.pr')[0],dd[2],...fk.slice(1),jz[0],...q('.c-dalsi dd')];zbyle.forEach((x,i)=>{x.dataset.zb=1});
  znaky=$$('#karta i');casti=$$('#karta b').map(b=>b);
  kusy=casti.map((b,i)=>{const d=document.createElement('div');d.className='let';d.innerHTML='<span></span><span></span>';const [x,y]=d.children;x.textContent=b.textContent;y.textContent=nem[i];document.body.insertBefore(d,$('#stin'));d.sir=y.offsetWidth+12;return d});
};
const PSANI=[.35,5],LET=5.5,KROK=.47,DOBA=.95,JAZ=11.2,KON=15.1;
window.snimek=t=>{
  // psaní
  const n=Math.floor(p(t,...PSANI)*znaky.length);znaky.forEach((z,i)=>z.style.opacity=i<n?1:0);
  const posuv=MOBIL?e(p(t,LET+3.1*KROK,LET+3.1*KROK+1.1)):0;
  const pryc=e(p(t,JAZ-.35,JAZ+.25)),kar=$('#karta');kar.style.opacity=1-pryc;kar.style.transform=MOBIL?'translateY('+(-190*posuv-60*pryc)+'px)':'translateX('+-90*pryc+'px)';
  const zr=znaky[Math.max(0,n-1)].getBoundingClientRect(),kur=$('#kur');kur.style.left=(n?zr.right+2:zr.left)+'px';kur.style.top=zr.top+3+'px';kur.style.fontSize=(MOBIL?36:31)+'px';kur.style.opacity=t<LET&&(n<znaky.length&&n>0||Math.floor(t*2.2)%2==0)?1:0;
  // papír
  const nahoru=o(p(t,4.5,5.6)),posun=e(p(t,JAZ-.3,JAZ+.5)),kon=e(p(t,KON,KON+.9));
  const a=MOBIL?{x:mix(110,190,posuv),y:mix(680,310,posuv),s:mix(860,700,posuv)/794}:{x:850,y:56,s:690/794},b=MOBIL?{x:130,y:400,s:820/794}:{x:940,y:54,s:560/794},z=MOBIL?{x:330,y:470,s:700/794}:{x:1050,y:80,s:500/794};
  let x=mix(mix(a.x,b.x,posun),z.x,kon),y=mix(mix(a.y,b.y,posun),z.y,kon)+(1-nahoru)*(H*.95),s=mix(mix(a.s,b.s,posun),z.s,kon);
  $('#cv').style.transform='translate('+x+'px,'+y+'px) scale('+s+')';
  const dx=MOBIL?mix(330,60,kon):mix(1050,770,kon),dy=MOBIL?mix(470,560,kon):mix(80,150,kon),ds=z.s;
  const dop=$('#dop');dop.style.opacity=kon>0?1:0;dop.style.transform='translate('+dx+'px,'+dy+'px) scale('+ds+')';dop.style.zIndex=kon>.5?2:0;
  // jazyky
  const zm=[JAZ,JAZ+1.15,JAZ+2.05,JAZ+2.95,KON],poradi=[1,2,3,4,1];let kt=0;zm.forEach((q,i)=>{if(t>=q)kt=i});
  $$('#cv>div').forEach(d=>{const j=+d.dataset.j,ted=poradi[kt],min=kt?poradi[kt-1]:1,k=kt?p(t,zm[kt],zm[kt]+.22):1;d.style.opacity=j===ted?(j===min?1:k):j===min?1:0;d.style.zIndex=j===ted?2:1});
  $$('#slovo span').forEach((w,i)=>{const od=zm[i],po=i<4?zm[i+1]:99,q=o(p(t,od+(i?0:.1),od+.45)),k=i<4?p(t,po-.02,po+.12):0;w.style.opacity=q*(1-k);w.style.transform='translateY('+((1-q)*46-k*30)+'px)'});
  // políčka
  const de=$('[data-j="1"]');
  casti.forEach((el,i)=>{
    const od=LET+i*KROK,q=e(p(t,od,od+DOBA)),hot=t>=od+DOBA-.06,zv=p(t,od-.18,od);el.style.background='rgba(255,255,255,'+(.2*zv)+')';
    const k=kusy[i],r=el.getClientRects()[0],c=cile[i][0].tagName==='H4'?cile[i][0]:cile[i].length>1?cile[i][1]:cile[i][0],rr=document.createRange();rr.selectNodeContents(c);const g=rr.getClientRects()[0]??c.getBoundingClientRect();
    // Štítek má na začátku přesně velikost českých slov a na konci přesně velikost řádku v životopise, takže okolní text nezakrývá.
    const pis=parseFloat(getComputedStyle(k).fontSize),psc=parseFloat(getComputedStyle(c).fontSize)*c.getBoundingClientRect().height/c.offsetHeight,sc0=(MOBIL?36:31)/pis,sc1=psc/pis;
    const sc=mix(sc0,sc1,q),kw=mix(r.width/sc0,k.sir,p(q,.42,.58)),kh=1.5*pis,cx=mix(r.left+r.width/2,g.left-6*sc1+k.sir*sc1/2,q),cy=mix(r.top+r.height/2,g.top+g.height/2,q);
    k.style.width=kw+'px';k.style.transform='translate('+(cx-kw/2)+'px,'+(cy-kh/2)+'px) scale('+sc+')';k.style.opacity=t<od||hot&&t>od+DOBA+.12?0:Math.min(p(t,od,od+.1),1-p(t,od+DOBA-.08,od+DOBA+.1));
    k.children[0].style.opacity=1-p(q,.42,.58);k.children[1].style.opacity=p(q,.42,.58);k.style.zIndex=5;
    const v=t<LET-1?0:p(t,od+DOBA-.1,od+DOBA+.08),zar=1-p(t,od+DOBA,od+DOBA+.9);
    cile[i].forEach(c=>{c.style.opacity=v;c.style.boxShadow=v&&zar?'0 0 0 4px rgba(159,182,209,'+.45*zar+')':'';c.style.background=v&&zar?'rgba(159,182,209,'+.45*zar+')':'';c.style.borderRadius='3px'});
  });
  const konecLetu=LET+casti.length*KROK+DOBA-.4;de.querySelectorAll('[data-zb]').forEach(q=>q.style.opacity=p(t,konecLetu-.3,konecLetu));
  // stažení
  const tl=$('#tl'),q=o(p(t,KON+.45,KON+.95)),kl=t>KON+2&&t<KON+2.16;tl.style.opacity=q;tl.style.transform='translateY('+(1-q)*30+'px) scale('+(kl?.95:1)+')';if(t>KON+2.16){tl.textContent='Staženo'}else tl.textContent='Stáhnout PDF';
  const mq=e(p(t,KON+1,KON+1.85)),tr=MOBIL?[60,240]:[92,268],m=$('#mys');m.style.opacity=p(t,KON+1,KON+1.2);m.style.left=mix(MOBIL?820:640,tr[0]+(MOBIL?210:150),mq)+'px';m.style.top=mix(MOBIL?620:800,tr[1]+(MOBIL?62:46),mq)+'px';m.style.transform='scale('+(kl?.88:1)+')';m.style.zIndex=6;tl.style.zIndex=5;
  const pz=[.2,LET-.2,JAZ,KON+.2,99];$$('.pop').forEach((w,i)=>{w.style.zIndex=6;w.style.opacity=p(t,pz[i],pz[i]+.3)*(1-p(t,pz[i+1]-.3,pz[i+1]))});$('#stin').style.zIndex=4;$('#cv').style.zIndex=1;
  $('#zav').style.zIndex=9;$('#zav').style.opacity=Math.max(1-p(t,0,.35),p(t,D-.45,D-.04));
};
</script></body></html>`;
}

const TYPY = { '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.css': 'text/css' };
async function stranka(browser, html, [w, h], meritko = 1) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: meritko });
  page.on('pageerror', (e) => { throw e; });
  await page.route('**/*', (r) => {
    const u = new URL(r.request().url()).pathname;
    if (u === '/') return r.fulfill({ contentType: 'text/html', body: html });
    const f = u === '/cv.css' ? path.join(KOREN, 'src/styles/zivotopis.css') : path.join(PUBLIC, u);
    return fs.existsSync(f) ? r.fulfill({ contentType: TYPY[path.extname(f)] ?? 'application/octet-stream', body: fs.readFileSync(f) }) : r.abort();
  });
  await page.goto('http://scena.local/');
  return page;
}

async function video(browser, docs, mobil) {
  const rozmer = mobil ? [1080, 1350] : [1600, 900];
  const html = scena(docs, mobil);
  const pocet = DELKA * FPS;
  const slozka = fs.mkdtempSync(path.join(os.tmpdir(), 'snimky-'));
  await Promise.all([0, 1, 2].map(async (v) => {
    const page = await stranka(browser, html, rozmer, mobil ? 1 : 1.6);
    await page.evaluate(() => window.priprav());
    for (let i = v; i < pocet; i += 3) {
      await page.evaluate((t) => window.snimek(t), i / FPS);
      await page.screenshot({ path: path.join(slozka, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
    }
    await page.close();
  }));
  const jmeno = path.join(PUBLIC, 'video', mobil ? 'zivotopis-zermatt-m' : 'zivotopis-zermatt');
  await prikaz('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(slozka, '%04d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `${jmeno}.mp4`]);
  // Obrázek před spuštěním: rozdělený text je vidět vlevo i vpravo.
  await prikaz('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(slozka, `${String(Math.round(8.6 * FPS)).padStart(4, '0')}.jpg`), '-quality', '80', `${jmeno}-1.webp`]);
  fs.rmSync(slozka, { recursive: true });
}
const prikaz = (p, a) => new Promise((ok, ne) => spawn(p, a, { stdio: 'inherit' }).on('exit', (k) => (k ? ne(new Error(`${p}: ${k}`)) : ok())));

const PISMA_CV = ['400 20px "CV Serif"', '400 13px "CV Inter"', '650 13px "CV Inter"', '400 13px "CV Archivo"', '700 13px "CV Archivo"'];
async function obrazky(browser, docs) {
  const page = await stranka(browser, '<!doctype html><link rel="stylesheet" href="/cv.css"><body style="margin:0"><div id="l" style="position:relative;width:794px;height:1123px;overflow:hidden"></div>', [794, 1123], 1000 / 794);
  const uloz = async (html, jmeno, male) => {
    await page.evaluate(async ([html, pisma]) => {
      const l = document.getElementById('l');
      l.innerHTML = html;
      await Promise.all([...pisma.map((f) => document.fonts.load(f, 'Žř')), ...[...l.querySelectorAll('img')].map((i) => i.decode())]);
      const v = l.firstElementChild;
      let k = v.classList.contains('do') ? 1 : 0.86;
      for (; k < 1.6; k += 0.02) { v.style.width = `${794 * k}px`; v.style.height = 'auto'; if (v.scrollHeight <= 1123 * k + 0.5) break; }
      v.style.height = `${1123 * k}px`;
      v.style.transform = `scale(${1 / k})`;
    }, [html, PISMA_CV]);
    const png = path.join(os.tmpdir(), `p-${jmeno}.png`);
    await page.screenshot({ path: png });
    const cil = (n) => path.join(PUBLIC, 'img/prihlaska', `${n}.webp`);
    await prikaz('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-quality', '82', cil(jmeno)]);
    if (male) await prikaz('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=300:424:flags=lanczos', '-quality', '82', cil(male)]);
    fs.unlinkSync(png);
  };
  // cv-<šablona>-<jazyk> a do-<jazyk> pro ukázku, s-<šablona> do výběru šablony.
  for (const [j, d] of docs.entries()) {
    for (const [v, html] of d.sablony.entries()) await uloz(html, `cv-${v}-${JAZYKY[j]}`, j === 1 && `s-${v}`);
    await uloz(d.do, `do-${JAZYKY[j]}`);
  }
}

(async () => {
  const [co = 'vse', ...casy] = process.argv.slice(2);
  const docs = await dokumenty();
  for (const s of ['video', 'img/prihlaska']) fs.mkdirSync(path.join(PUBLIC, s), { recursive: true });
  const browser = await chromium.launch();
  if (co === 'snimky') {
    for (const mobil of [false, true]) {
      const page = await stranka(browser, scena(docs, mobil), mobil ? [1080, 1350] : [1600, 900]);
      await page.evaluate(() => window.priprav());
      for (const t of casy) { await page.evaluate((x) => window.snimek(x), Number(t)); await page.screenshot({ path: path.join(os.tmpdir(), `snimek-${mobil ? 'm' : 'd'}-${t}.jpg`), type: 'jpeg' }); }
    }
  }
  if (co === 'vse' || co === 'obrazky') await obrazky(browser, docs);
  if (co === 'vse' || co === 'video') await video(browser, docs, false);
  if (co === 'vse' || co === 'mobil') await video(browser, docs, true);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
