/** Stránka A4 při 96 dpi. */
export const SIRKA = 794;
const VYSKA = 1123;

/** Obsah, který se nevejde na jednu stranu, se celý o kousek zmenší. Krátký životopis se naopak trochu zvětší, ať stránka není prázdná. */
export function vejdiSe(list: HTMLElement): number {
  const cv = list.firstElementChild as HTMLElement;
  let k = cv.classList.contains('do') ? 1 : 0.86;
  for (; k < 1.6; k += 0.02) {
    cv.style.width = `${SIRKA * k}px`;
    cv.style.height = 'auto';
    if (cv.scrollHeight <= VYSKA * k + 0.5) break;
  }
  cv.style.height = `${VYSKA * k}px`;
  return k;
}
