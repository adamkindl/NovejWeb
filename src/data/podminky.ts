// Obchodní podmínky Životopisu do Švýcarska podle pravidel platných od 1. 1. 2027. Zobrazují se na /obchodni-podminky/
// a celé jdou i do potvrzovacího e-mailu: potvrzení smlouvy musí zákazník dostat tak, aby si ho mohl uložit (§ 1824a občanského zákoníku).
// Prostý text bez HTML. Každá změna = nové datum v PODMINKY_OD.
import { CENA, DNI, PODMINKY_OD, prodejce } from './prodej';

export const podminky: { nadpis: string; text: string[] }[] = [
  { nadpis: 'Kdo prodává', text: [`${prodejce.jmeno}, IČO ${prodejce.ico}, sídlo ${prodejce.sidlo}, zapsáno v živnostenském rejstříku. Telefon ${prodejce.telefon}, e-mail ${prodejce.email}.`] },
  { nadpis: 'Co kupuješ', text: [
    `Životopis do Švýcarska. Je v něm životopis, motivační dopis a text do e-mailu podle údajů, které vyplníš na webu. Dostaneš je česky, německy, francouzsky, italsky a anglicky, životopis v pěti šablonách, a stáhneš si je v PDF. Upravovat a stahovat je můžeš ${DNI} dní od zaplacení, pro libovolný počet firem.`,
    'Nákup platí pro jednu osobu. Poznáme ji podle data narození, které po odemknutí už nejde změnit. Když v něm máš chybu, napiš nám.',
    'Potřebuješ běžný prohlížeč se zapnutým JavaScriptem a program na otevření PDF.',
    'Překlady názvů profesí a úkolů jsou z evropské klasifikace povolání ESCO a z našeho slovníku. Když necháš formulář vyplnit samo, tvůj text rozdělí umělá inteligence a může se splést. Za pravdivost údajů odpovídáš ty, proto si dokumenty před odesláním přečti.',
    'Nehledáme ti práci a neslibujeme, že tě firma přijme.',
  ] },
  { nadpis: 'Cena a platba', text: [`Cena je ${CENA} Kč a je konečná. Platíš jednou, nic se samo neprodlouží. Platí se kartou přes platební bránu, údaje o kartě nevidíme.`] },
  { nadpis: 'Kdy to dostaneš', text: ['Smlouva vzniká zaplacením objednávky. Potvrzení a odkaz ti hned přijdou e-mailem. Hotové dokumenty se ukážou, jakmile je odemkneš.'] },
  { nadpis: 'Odstoupení od smlouvy', text: [
    'Od smlouvy můžeš odstoupit do 14 dnů od zaplacení, bez udání důvodu. Tlačítko „Odstoupit od smlouvy“ je na stránce wayvya.cz/odstoupeni a v patičce webu. Stačí taky napsat na náš e-mail. Přijetí ti hned potvrdíme.',
    'Peníze vrátíme do 14 dnů stejným způsobem, jakým přišly.',
    'Když dokumenty odemkneš, dostaneš je celé hned. Před odemknutím proto potvrzuješ, že s tím souhlasíš a že tím právo odstoupit do 14 dnů ztrácíš (§ 1837 písm. l) občanského zákoníku). Dokud je neodemkneš, právo ti zůstává.',
  ] },
  { nadpis: 'Když něco nefunguje', text: [
    `Napiš na ${prodejce.email}, co se stalo. Přijetí reklamace ti potvrdíme a chybu odstraníme v přiměřené době, nejpozději do 30 dnů. Když to nepůjde, můžeš chtít slevu, nebo od smlouvy odstoupit a dostat peníze zpátky. Tahle práva ti dává občanský zákoník (§ 2389a a další) a odemknutím o ně nepřijdeš.`,
    'Když se nedohodneme, může spor mimo soud řešit Česká obchodní inspekce, coi.gov.cz/informace-o-adr.',
  ] },
  { nadpis: 'Osobní údaje', text: ['Jak s nimi zacházíme, je na wayvya.cz/zasady-zpracovani-osobnich-udaju.'] },
  { nadpis: 'Platnost', text: [`Podmínky platí od ${PODMINKY_OD}. Smlouva se řídí českým právem, uzavírá se v češtině a nikde ji neukládáme zvlášť. Její znění máš v potvrzovacím e-mailu.`] },
];
