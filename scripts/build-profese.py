"""Profese a úkoly z evropské klasifikace ESCO pro Životopis do Švýcarska.

Vstup: složka se staženými daty z API https://ec.europa.eu/esco/api
  occupation.json, skill.json   {uri: {jazyk: název}}
  o/<uuid>.json                 {u, p: názvy, a: další názvy, e: hlavní dovednosti, o: vedlejší}
Výstup: public/data/profese.json (český rejstřík pro hledání) a public/esco/<00–63>.json (překlady, jen pro server).
Použití: python3 scripts/build-profese.py <složka>

ESCO smí každý používat zdarma, když uvede zdroj (rozhodnutí Komise 2011/833/EU). Zdroj je napsaný na stránce /zivotopis/.
"""
import collections, glob, json, os, re, sys, unicodedata

VSTUP = sys.argv[1]
KOREN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
JAZYKY = ['cs', 'de', 'fr', 'it', 'en']
MAX_UKOLU = 30

# Tyhle profese máme ve vlastním slovníku (worker/zivotopis/slovnik.ts), z ESCO se nepřebírají.
VLASTNI = {
    'obsluha': ('Číšník', 'Servírka', 'cisnice | obsluha | obsluha restaurace | servis | plac', ['číšník/číšnice']),
    'pokoje': ('Pokojský', 'Pokojská', 'uklid pokoju | uklizecka v hotelu | housekeeping', ['pokojský/pokojská']),
    'kuchar': ('Kuchař', 'Kuchařka', 'sefkuchar | kuchyne', ['kuchař/kuchařka']),
    'pomoc': ('Pomocník v kuchyni', 'Pomocnice v kuchyni', 'pomocna sila v kuchyni | pomocny kuchar | umyvac nadobi | myc nadobi | myti nadobi | nadobi | kuchynska sila', ['pomocný kuchař/pomocná kuchařka', 'pomocná síla v kuchyni']),
    'recepce': ('Recepční', 'Recepční', 'recepce | hotelovy recepcni', []),
    'bar': ('Barman', 'Barmanka', 'bar | barista | baristka', ['barman/barmanka']),
    'lyze': ('Instruktor lyžování', 'Instruktorka lyžování', 'lyzarsky instruktor | ucitel lyzovani | lyze | snowboard', ['instruktor lyžování/instruktorka lyžování']),
    'udrzba': ('Údržbář', 'Údržbářka', 'udrzba | domovnik | hausmeister', []),
    'prodej': ('Prodavač', 'Prodavačka', 'obchod | pokladni | prodej', ['prodavač/prodavačka']),
    'sklad': ('Skladník', 'Skladnice', 'sklad | picker | baleni', ['skladník/skladnice']),
    'vyroba': ('Dělník ve výrobě', 'Dělnice ve výrobě', 'operator vyroby | vyroba | tovarna | linka | montaz', []),
    'lanovka': ('Obsluha lanovky a vleku', 'Obsluha lanovky a vleku', 'lanovka | vlek | vlekar | lanovkar | obsluha vleku', []),
    'stavba': ('Pomocný dělník na stavbě', 'Pomocná dělnice na stavbě', 'stavba | stavebni delnik | pomocny delnik | pridavac', []),
    'uklid': ('Uklízeč', 'Uklízečka', 'uklid', ['uklízeč/uklízečka']),
    'ridic': ('Řidič', 'Řidička', 'kuryr | rozvoz | dodavka', []),
    'kancelar': ('Pracovník v kanceláři', 'Pracovnice v kanceláři', 'administrativa | asistentka | kancelar | sekretarka', []),
}

# Slova, kterými lidé profesi hledají, ale ESCO je nezná.
JINAK = {
    '45037d43': 'ridic kamionu | kamion | kamionak | ridic nakladaku',
    '15620506': 'malir pokoju | malir a naterac | naterac',
    'd38c2107': 'sanitar | sanitarka | pomocny zdravotnik',
    'c9191f7f': 'zemedelec | farmar | prace na farme | delnik na farme',
    '4552095e': 'farmar',
    '1b8c75a9': 'traktorista',
    '373db468': 'cesac | sklizen | brigada na vinici',
    '773cf1de': 'drevorubec | tezba dreva | motorova pila',
    '0a5356bc': 'au pair | hlidani deti',
    'eeac6251': 'ridic vzv | vzv | vysokozdvizny vozik | jesterka',
    '0da51178': 'pradelna | pradlena',
    '7ed2e153': 'postak | postacka | posta',
    'c0768628': 'kvetinar | kvetinarka | kvetinarstvi',
    '7a0afb5e': 'tunelar',
    '7833d5cd': 'robotika',
    '2d92f7f5': 'sommelier',
    'a02a1117': 'pizzar | pizzarka | pizza',
    '55d60ead': 'ucitelka materske skoly | ucitel v materske skole | skolka',
    'bd5a2f44': 'vojak | vojakyne',
    '808becc8': 'manipulant | manipulant ve skladu',
}

def cisti(s):
    s = re.sub(r'\s+', ' ', (s or '').replace("'", '’').replace('\u200b', '')).strip().strip('.,;')
    return re.sub(r'(\w) - (und|oder)\b', r'\1- \2', s).replace('–-', '–')

def svycarsky(s, j):
    return s.replace('ß', 'ss') if j == 'de' else s

def rody(nazev):
    """„číšník/číšnice“ → (číšník, číšnice). Když je druhá část kratší, doplní se společný konec."""
    casti = [cisti(re.sub(r'(\w)– ', r'\1 – ', x)) for x in nazev.split('/')]
    if len(casti) > 2 and len(casti) % 2 == 0:
        # „Import-/Exportmanager/Import-/Exportmanagerin“: lomítko je i uvnitř názvu.
        p = len(casti) // 2
        casti = ['/'.join(casti[:p]), '/'.join(casti[p:])]
    if len(casti) != 2 or not all(casti):
        return (cisti(nazev),) * 2
    m, z = casti
    a, b = m.split(), z.split()
    if a[-1] == b[-1]:
        pass
    elif len(a) < len(b):
        m = ' '.join(a + b[len(a):])
    elif len(b) < len(a):
        z = ' '.join(b + a[len(b):])
    return m, z

def holy(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c))

velke = lambda s: s[:1].upper() + s[1:]

dovednosti = json.load(open(os.path.join(VSTUP, 'skill.json')))
vynechat = {x for v in VLASTNI.values() for x in v[3]}
rejstrik = [[k, v[0], v[1], v[2]] for k, v in VLASTNI.items()]
sady = collections.defaultdict(dict)
bez_ukolu = preskoceno = 0
for soubor in sorted(glob.glob(os.path.join(VSTUP, 'o', '*.json'))):
    d = json.load(open(soubor))
    if not all(d['p'].get(j) for j in JAZYKY):
        preskoceno += 1
        continue
    if cisti(d['p']['cs']) in vynechat:
        continue
    kod = d['u'].split('/')[-1][:8]
    par = [rody(svycarsky(d['p'][j], j)) for j in JAZYKY]
    # Němčina píše názvy profesí s velkým písmenem, ostatní jazyky je velkým začínají jen na začátku řádku.
    m = [velke(x[0]) for x in par]
    z = [velke(x[1]) for x in par]
    ukoly, videno = [], set()
    for uri, druh in d['e'] + d['o']:
        if druh == 'knowledge':
            continue
        s = dovednosti.get(uri)
        if not s or not all(s.get(j) for j in JAZYKY):
            continue
        t = [velke(svycarsky(cisti(s[j]), j)) for j in JAZYKY]
        # Dlouhé úřední věty se do životopisu nehodí.
        if max(map(len, t)) > 95 or t[0] in videno:
            continue
        videno.add(t[0])
        ukoly.append(t)
        if len(ukoly) == MAX_UKOLU:
            break
    # Napřed úkoly, které mají s názvem profese společný kořen slova (svářeč → svařování). Pořadí jinak zůstává z ESCO.
    koreny = {w[:4] for w in re.findall(r'\w{5,}', holy(m[0]))}
    ukoly.sort(key=lambda t: not any(w[:4] in koreny for w in re.findall(r'\w{5,}', holy(t[0]))))
    if not ukoly:
        bez_ukolu += 1
    sada = f'{int(kod[:2], 16) % 64:02d}'
    assert kod not in sady[sada], kod
    sady[sada][kod] = {'m': m, 'z': z, 'u': ukoly}
    dalsi = {holy(cisti(x)) for x in d['a'].get('cs') or []} - {holy(m[0]), holy(z[0])}
    dalsi |= set(JINAK.pop(kod, '').split(' | ')) - {''}
    rejstrik.append([kod, m[0], z[0], ' | '.join(sorted(dalsi))])

assert not JINAK, JINAK
prvni, ostatni = rejstrik[:len(VLASTNI)], rejstrik[len(VLASTNI):]
ostatni.sort(key=lambda r: holy(r[1]))
os.makedirs(os.path.join(KOREN, 'esco'), exist_ok=True)
uloz = lambda cesta, x: open(os.path.join(KOREN, cesta), 'w').write(json.dumps(x, ensure_ascii=False, separators=(',', ':')))
uloz('data/profese.json', prvni + ostatni)
for k, v in sady.items():
    uloz(f'esco/{k}.json', v)
print('profesí', len(rejstrik), 'sad', len(sady), 'bez úkolů', bez_ukolu, 'chybí překlad', preskoceno)
