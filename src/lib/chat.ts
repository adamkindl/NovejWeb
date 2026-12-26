// Sdílená logika chatu s AI asistentem: sekce na úvodní stránce i plovoucí okno na všech stránkách.
// Otázka jde na /api/ask (Cloudflare Worker, worker/index.ts), odpověď se ukáže i s odkazy na zdroje.

const ERRORS: Record<string, string> = {
  not_configured: 'Asistenta právě zapínáme. Zkus to prosím za pár dní.',
  rate_limited: 'Moc otázek naráz. Zkus to znovu za minutu.',
  daily_limit: 'Na dnešek jsi vyčerpal limit otázek. Zkus to zase zítra, nebo mrkni do článků.',
  busy: 'Asistent je teď přetížený. Zkus to za chvíli.',
  bad_question: 'Napiš otázku o 3 až 300 znacích.',
};

/** Pojistka: když model přece jen pošle Markdown, uděláme z něj prostý text. */
function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // [text](odkaz) → text
    .replace(/(\*\*|__)(.+?)\1/g, '$2') // **tučně** → tučně
    .replace(/(^|[^*\w])\*(?!\s)([^*]+?)\*(?!\w)/g, '$1$2') // *kurzíva* → kurzíva
    .replace(/^#{1,6}\s+/gm, '') // nadpisy
    .replace(/^\s*[-*•]\s+/gm, '– ') // odrážky
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

interface Answer { answer?: string; sources?: { title: string; url: string }[]; followups?: string[]; error?: string }

/** Napojí chat uvnitř `root`: potřebuje .ai-log, .ai-form s inputem .ai-text a volitelně tlačítka .ai-chip. */
export function mountChat(root: HTMLElement) {
  const log = root.querySelector<HTMLElement>('.ai-log');
  const form = root.querySelector<HTMLFormElement>('.ai-form');
  const input = root.querySelector<HTMLInputElement>('.ai-text');
  if (!log || !form || !input) return;
  const send = form.querySelector('button') as HTMLButtonElement;

  /** Poslední otázky a odpovědi, aby asistent chápal „a v Zugu?“. Žijí jen v otevřené stránce, nikam se neukládají. */
  const history: { q: string; a: string }[] = [];

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /** Bublina „píše…“ se třemi tečkami, dokud nepřijde odpověď. */
  const typing = () => {
    const p = document.createElement('p');
    p.className = 'ai-msg bot typing';
    p.setAttribute('aria-label', 'Asistent píše');
    for (let i = 0; i < 3; i++) p.append(document.createElement('i'));
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  };

  /** Vypíše odpověď plynule slovo po slově (celkem nejvýš ~1,5 s), pak ukáže zdroje. */
  const typeOut = (p: HTMLElement, text: string, finish: () => void) => {
    // Čtečka obrazovky počká na celou odpověď, jinak by hlásila každé slovo zvlášť.
    log.setAttribute('aria-busy', 'true');
    const done = () => { finish(); log.removeAttribute('aria-busy'); };
    if (still.matches) { p.textContent = text; done(); return; }
    const words = text.split(/(\s+)/);
    const step = Math.max(12, Math.min(40, 1500 / Math.max(1, words.length / 2)));
    const span = document.createElement('span');
    p.append(span);
    let i = 0;
    const tick = () => {
      span.textContent += (words[i] ?? '') + (words[i + 1] ?? '');
      i += 2;
      const nearBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
      if (nearBottom) log.scrollTop = log.scrollHeight;
      if (i < words.length) window.setTimeout(tick, step);
      else done();
    };
    tick();
  };

  const add = (cls: string, text: string) => {
    const p = document.createElement('p');
    p.className = `ai-msg ${cls}`;
    p.textContent = text;
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  };

  /** Když odpověď nepřijde, vrátíme otázku do pole, ať ji člověk nemusí psát znovu. */
  const giveBack = (question: string) => { if (!input.value) input.value = question; };

  const ask = async (raw: string) => {
    const question = raw.trim();
    if (!question || send.disabled) return;
    if (question.length < 3) { add('bot err', ERRORS.bad_question); return; }
    log.querySelectorAll('.ai-q, .ai-more').forEach((el) => el.remove());
    add('me', question);
    input.value = '';
    send.disabled = true;
    const wait = typing();
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history }),
      });
      const data = (await res.json().catch(() => ({}))) as Answer;
      wait.remove();
      if (!res.ok || !data.answer) {
        add('bot err', ERRORS[data.error ?? ''] ?? 'Něco se pokazilo. Zkus to prosím znovu.');
        giveBack(question);
      } else {
        const p = add('bot', '');
        history.push({ q: question, a: data.answer });
        if (history.length > 3) history.shift();
        const sources = data.sources ?? [];
        typeOut(p, plain(data.answer), () => {
          // Zdroje jsou schované pod „···“, ukážou se až na kliknutí.
          if (sources.length) {
            const more = document.createElement('button');
            more.type = 'button';
            more.className = 'ai-dots';
            more.setAttribute('aria-label', 'Zobrazit zdroje');
            more.setAttribute('aria-expanded', 'false');
            more.textContent = '···';
            const src = document.createElement('span');
            src.className = 'ai-src';
            src.hidden = true;
            src.append('Zdroje: ');
            sources.forEach((s, i) => {
              const a = document.createElement('a');
              a.href = s.url;
              a.textContent = s.title;
              src.append(a);
              if (i < sources.length - 1) src.append(' · ');
            });
            more.addEventListener('click', () => {
              src.hidden = !src.hidden;
              more.setAttribute('aria-expanded', String(!src.hidden));
              more.setAttribute('aria-label', src.hidden ? 'Zobrazit zdroje' : 'Skrýt zdroje');
            });
            p.append(more, src);
          }
          // Navazující otázky jako klikací okénka.
          const followups = (data.followups ?? []).slice(0, 3);
          if (followups.length) {
            const box = document.createElement('div');
            box.className = 'ai-more';
            for (const q of followups) {
              const chip = document.createElement('button');
              chip.type = 'button';
              chip.className = 'ai-chip ai-next';
              chip.textContent = q;
              box.append(chip);
            }
            log.append(box);
          }
          log.scrollTop = log.scrollHeight;
          send.disabled = false;
        });
        return;
      }
    } catch {
      wait.remove();
      add('bot err', 'Nepodařilo se spojit. Zkontroluj připojení a zkus to znovu.');
      giveBack(question);
    }
    send.disabled = false;
    log.scrollTop = log.scrollHeight;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(input.value);
  });
  log.addEventListener('click', (e) => {
    const chip = (e.target as HTMLElement).closest<HTMLButtonElement>('.ai-chip');
    if (chip) ask(chip.textContent ?? '');
  });
}
