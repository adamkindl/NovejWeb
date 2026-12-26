// Placená Přihláška na počkání: cena, délka přístupu a údaje prodejce.
//
// Dokud nejsou vyplněné VŠECHNY údaje prodejce, nejde nic koupit: stránka to napíše a server platbu odmítne.
// Údaje musí odpovídat živnostenskému rejstříku. Nikdy sem nedávej vymyšlené ani zkušební údaje.

export const prodejce = {
  /** Jméno a příjmení podle živnosti, případně název firmy. */
  jmeno: '',
  ico: '',
  /** Sídlo podle rejstříku. */
  sidlo: '',
  /** Zákon chce i telefon (§ 1820 občanského zákoníku). */
  telefon: '',
  email: 'info@wayvya.cz',
};

/** Cena v Kč, konečná. */
export const CENA = 249;
/** Kolik dní po zaplacení jde dokumenty stahovat a upravovat. */
export const DNI = 30;
/** Verze obchodních podmínek, ukládá se k platbě. */
export const PODMINKY_OD = '';

export const prodejOtevren = Object.values(prodejce).every((v) => v.trim() !== '') && PODMINKY_OD !== '';
