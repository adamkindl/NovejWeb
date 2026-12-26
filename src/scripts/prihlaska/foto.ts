// Fotka do životopisu: načtení ze souboru, galerie nebo foťáku a okno, ve kterém si člověk posune výřez.
// Všechno běží v prohlížeči, fotka se nikam neposílá.

/** Poměr místa pro fotku v životopisu (zivotopis.css, .ph). PDF obrázek roztáhne přesně na něj, proto musí sedět. */
const POMER = 7 / 9;
const VYSTUP = { w: 700, h: 900 };
/** Pod touhle šířkou výřezu (v bodech původní fotky) je tisk viditelně rozmazaný. */
const MALA = 280;
const NEJVIC = 2000;
const PRIBLIZENI = 5;

const platno = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });

/** Fotka zmenšená na rozumnou velikost. Otočení z foťáku prohlížeč použije sám. */
export async function otevri(f: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(f);
  try {
    const i = new Image();
    i.src = url;
    await i.decode();
    const k = Math.min(1, NEJVIC / Math.max(i.naturalWidth, i.naturalHeight));
    const c = platno(i.naturalWidth * k, i.naturalHeight * k);
    const g = c.getContext('2d')!;
    // Průhledné PNG by v JPG zčernalo.
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(i, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(url); }
}

function otoc(z: HTMLCanvasElement): HTMLCanvasElement {
  const c = platno(z.height, z.width);
  const g = c.getContext('2d')!;
  g.translate(c.width, 0);
  g.rotate(Math.PI / 2);
  g.drawImage(z, 0, 0);
  return c;
}

/** Otevře okno s výřezem. Vrátí hotovou fotku, nebo null, když to člověk zavře. */
export function orez(kam: HTMLElement, puvodni: HTMLCanvasElement): Promise<{ data: string; zdroj: HTMLCanvasElement } | null> {
  const d = document.createElement('dialog');
  d.className = 'orez';
  d.setAttribute('aria-labelledby', 'orez-nadpis');
  d.innerHTML = `<h2 id="orez-nadpis">Posuň si fotku</h2>
    <div class="plo" tabindex="0" role="group" aria-label="Fotka. Posouvá se tažením nebo šipkami."><div class="vyr"></div></div>
    <div class="pri"><input type="range" min="0" max="100" value="0" aria-label="Přiblížení"><button type="button" class="lnk" data-o="otoc">Otočit</button></div>
    <p class="chy" role="status"></p>
    <div class="akce"><button type="button" class="btn" data-o="ok">Použít fotku</button><button type="button" class="lnk" data-o="ne">Zrušit</button></div>`;
  kam.append(d);
  const plocha = d.querySelector<HTMLElement>('.plo')!;
  const ram = d.querySelector<HTMLElement>('.vyr')!;
  const tahlo = d.querySelector<HTMLInputElement>('input')!;
  const hlas = d.querySelector<HTMLElement>('.chy')!;

  let zdroj = puvodni;
  // Bod fotky, který je uprostřed rámečku, a kolik bodů obrazovky připadá na jeden bod fotky.
  let x = 0;
  let y = 0;
  let z = 1;
  let nejmin = 1;

  const kresli = () => {
    const w = ram.clientWidth;
    const h = ram.clientHeight;
    z = Math.min(Math.max(z, nejmin), nejmin * PRIBLIZENI);
    x = Math.min(Math.max(x, w / 2 / z), zdroj.width - w / 2 / z);
    y = Math.min(Math.max(y, h / 2 / z), zdroj.height - h / 2 / z);
    zdroj.style.transform = `translate(${plocha.clientWidth / 2 - x * z}px, ${plocha.clientHeight / 2 - y * z}px) scale(${z})`;
    tahlo.value = String((Math.log(z / nejmin) / Math.log(PRIBLIZENI)) * 100);
    hlas.textContent = w / z < MALA ? 'Fotka je malá, v životopisu může být rozmazaná.' : '';
  };
  const usad = () => {
    // Starší prohlížeče neznají aspect-ratio.
    ram.style.width = `${ram.clientHeight * POMER}px`;
    plocha.querySelector('canvas')?.remove();
    plocha.prepend(zdroj);
    nejmin = Math.max(ram.clientWidth / zdroj.width, ram.clientHeight / zdroj.height);
    z = nejmin;
    x = zdroj.width / 2;
    // Obličej bývá v horní části, proto začínáme výš než uprostřed.
    const volno = zdroj.height - ram.clientHeight / z;
    y = ram.clientHeight / 2 / z + volno / 3;
    kresli();
  };
  /** Přiblíží tak, aby místo pod prstem nebo myší zůstalo na místě. */
  const pribliz = (nove: number, px: number, py: number) => {
    const r = plocha.getBoundingClientRect();
    const dx = px - r.left - r.width / 2;
    const dy = py - r.top - r.height / 2;
    const cil = Math.min(Math.max(nove, nejmin), nejmin * PRIBLIZENI);
    x += dx / z - dx / cil;
    y += dy / z - dy / cil;
    z = cil;
    kresli();
  };

  const prsty = new Map<number, { x: number; y: number }>();
  plocha.addEventListener('pointerdown', (e) => { if (e.button) return; plocha.setPointerCapture(e.pointerId); prsty.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  plocha.addEventListener('pointermove', (e) => {
    const p = prsty.get(e.pointerId);
    if (!p) return;
    const druhy = [...prsty].find(([id]) => id !== e.pointerId)?.[1];
    // U dvou prstů se fotka hýbe s jejich středem, každý prst tedy přidá půlku.
    x -= (e.clientX - p.x) / z / (druhy ? 2 : 1);
    y -= (e.clientY - p.y) / z / (druhy ? 2 : 1);
    if (druhy) {
      const pred = Math.hypot(p.x - druhy.x, p.y - druhy.y);
      const po = Math.hypot(e.clientX - druhy.x, e.clientY - druhy.y);
      if (pred > 10) pribliz((z * po) / pred, (e.clientX + druhy.x) / 2, (e.clientY + druhy.y) / 2);
    }
    prsty.set(e.pointerId, { x: e.clientX, y: e.clientY });
    kresli();
  });
  for (const u of ['pointerup', 'pointercancel'] as const) plocha.addEventListener(u, (e) => prsty.delete(e.pointerId));
  plocha.addEventListener('wheel', (e) => { e.preventDefault(); pribliz(z * Math.exp(-e.deltaY / 400), e.clientX, e.clientY); }, { passive: false });
  plocha.addEventListener('keydown', (e) => {
    const s = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!s) return;
    e.preventDefault();
    x -= (s[0] * -12) / z;
    y -= (s[1] * -12) / z;
    kresli();
  });
  tahlo.addEventListener('input', (e) => {
    // Formulář pod oknem poslouchá stejnou událost.
    e.stopPropagation();
    z = nejmin * PRIBLIZENI ** (Number(tahlo.value) / 100);
    kresli();
  });
  const zmena = new ResizeObserver(() => { ram.style.width = `${ram.clientHeight * POMER}px`; const k = z / nejmin; nejmin = Math.max(ram.clientWidth / zdroj.width, ram.clientHeight / zdroj.height); z = nejmin * k; kresli(); });

  return new Promise((hotovo) => {
    const zavri = (v: { data: string; zdroj: HTMLCanvasElement } | null) => { zmena.disconnect(); d.close?.(); d.remove(); hotovo(v); };
    d.addEventListener('cancel', (e) => { e.preventDefault(); zavri(null); });
    d.addEventListener('click', (e) => {
      const o = (e.target as Element).closest<HTMLElement>('[data-o]')?.dataset.o;
      if (!o) return;
      e.stopPropagation();
      if (o === 'ne') zavri(null);
      else if (o === 'otoc') { const n = otoc(zdroj); plocha.querySelector('canvas')?.remove(); zdroj = n; usad(); }
      else {
        const c = platno(VYSTUP.w, VYSTUP.h);
        const g = c.getContext('2d')!;
        g.imageSmoothingQuality = 'high';
        const sw = ram.clientWidth / z;
        g.drawImage(zdroj, x - sw / 2, y - sw / POMER / 2, sw, sw / POMER, 0, 0, c.width, c.height);
        zavri({ data: c.toDataURL('image/jpeg', 0.88), zdroj });
      }
    });
    // Safari starší než 15.4 okno <dialog> nezná, tam ho drží na místě styl .stare.
    if (d.showModal) d.showModal(); else { d.classList.add('stare'); d.setAttribute('open', ''); }
    usad();
    zmena.observe(plocha);
    plocha.focus();
  });
}
