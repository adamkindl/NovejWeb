// Sdílená logika chatu s AI asistentem: sekce na úvodní stránce i plovoucí okno na všech stránkách.
// Otázka jde na /api/ask (Cloudflare Worker, worker/index.ts), odpověď se ukáže i s odkazy na zdroje.

const ERRORS: Record<string, string> = {
  not_configured: 'Asistenta právě zapínáme. Zkus to prosím za pár dní.',
  rate_limited: 'Moc otázek naráz. Zkus to znovu za minutu.',
  busy: 'Asistent je teď přetížený. Zkus to za chvíli.',
  bad_question: 'Napiš otázku o 3 až 500 znacích.',
};

interface Answer { answer?: string; sources?: { title: string; url: string }[]; error?: string }

/** Napojí chat uvnitř `root`: potřebuje .ai-log, .ai-form s inputem .ai-text a volitelně tlačítka .ai-chip. */
export function mountChat(root: HTMLElement) {
  const log = root.querySelector<HTMLElement>('.ai-log');
  const form = root.querySelector<HTMLFormElement>('.ai-form');
  const input = root.querySelector<HTMLInputElement>('.ai-text');
  if (!log || !form || !input) return;
  const send = form.querySelector('button') as HTMLButtonElement;

  const add = (cls: string, text: string) => {
    const p = document.createElement('p');
    p.className = `ai-msg ${cls}`;
    p.textContent = text;
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  };

  const ask = async (raw: string) => {
    const question = raw.trim();
    if (!question || send.disabled) return;
    log.querySelector('.ai-q')?.remove();
    add('me', question);
    input.value = '';
    send.disabled = true;
    const wait = add('bot wait', 'Hledám v ověřených zdrojích…');
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      const data = (await res.json().catch(() => ({}))) as Answer;
      wait.remove();
      if (!res.ok || !data.answer) {
        add('bot err', ERRORS[data.error ?? ''] ?? 'Něco se pokazilo. Zkus to prosím znovu.');
      } else {
        const p = add('bot', data.answer);
        const sources = data.sources ?? [];
        if (sources.length) {
          const src = document.createElement('span');
          src.className = 'ai-src';
          src.append('Zdroje: ');
          sources.forEach((s, i) => {
            const a = document.createElement('a');
            a.href = s.url;
            a.textContent = s.title;
            src.append(a);
            if (i < sources.length - 1) src.append(', ');
          });
          p.append(src);
        }
      }
    } catch {
      wait.remove();
      add('bot err', 'Nepodařilo se spojit. Zkontroluj připojení a zkus to znovu.');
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
