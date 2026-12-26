// Pohyblivé obrázky hor: přes obrázek se po načtení stránky prolne krátká smyčka bez zvuku.
// Když se video nepřehraje nebo ho člověk nechce (omezený pohyb, šetření dat, pomalé připojení), zůstane obrázek.
// Značka: <video data-pohyb="/img/hory/nazev-1" muted loop playsinline>, soubory nazev-1[-m].av1.mp4 a .h264.mp4 (-m = telefon).
const stopped = new WeakSet<HTMLVideoElement>();
const inView = new WeakSet<HTMLVideoElement>();
const started = new WeakSet<HTMLVideoElement>();

const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const allowed = () => !reduce.matches && !net?.saveData && !/2g|3g/.test(net?.effectiveType ?? '');

// AV1 je menší, ale jen když ho zařízení přehraje úsporně; jinak H.264, které umí všude.
const av1 = navigator.mediaCapabilities
  ?.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="av01.0.08M.08"', width: 1920, height: 1080, bitrate: 1_500_000, framerate: 25 } })
  .then((r) => r.supported && r.smooth && r.powerEfficient, () => false) ?? Promise.resolve(false);

const update = (v: HTMLVideoElement) => {
  if (inView.has(v) && !stopped.has(v) && allowed()) {
    if (started.has(v)) v.play().catch(() => {});
    else void start(v);
  } else v.pause();
  if (reduce.matches) v.classList.remove('bezi');
};

async function start(v: HTMLVideoElement) {
  started.add(v);
  try {
    const phone = window.matchMedia('(max-width: 700px)').matches ? '-m' : '';
    v.dataset.telefon = phone && '1';
    // Celý soubor najednou: Safari jinak chce stahování po částech, které hosting neumí zaručit, a smyčka se nezasekne.
    const url = `${v.dataset.pohyb}${phone}.${(await av1) ? 'av1' : 'h264'}.mp4`;
    let res = await fetch(url);
    // Během nasazování může soubor chvíli chybět a prohlížeč by si tu chybu pamatoval týden.
    if (!res.ok) res = await fetch(url, { cache: 'reload' });
    if (!res.ok) return;
    v.muted = true;
    v.src = URL.createObjectURL(await res.blob());
    v.addEventListener('playing', () => v.classList.add('bezi'));
    update(v);
  } catch { /* zůstane obrázek */ }
}

/** Zastaví nebo znovu pustí video, které zrovna není vidět (úvodní obrázek stažený za kalkulačku). */
export function pauza(v: HTMLVideoElement | null, stop: boolean) {
  if (!v || stopped.has(v) === stop) return;
  if (stop) stopped.add(v); else stopped.delete(v);
  update(v);
}

const videos = document.querySelectorAll<HTMLVideoElement>('video[data-pohyb]');
const watch = () => {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting) inView.add(v); else inView.delete(v);
    update(v);
  }), { rootMargin: '200px 0px' });
  videos.forEach((v) => io.observe(v));
  reduce.addEventListener('change', () => videos.forEach(update));
};
// Až je stránka celá načtená, ať video nezdržuje text a kalkulačku.
if (videos.length) {
  if (document.readyState === 'complete') watch();
  else window.addEventListener('load', () => window.setTimeout(watch, 300), { once: true });
}
