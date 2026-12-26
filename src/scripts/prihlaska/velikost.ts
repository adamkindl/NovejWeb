/** Stránka A4 při 96 dpi. */
export const SIRKA = 794;
const VYSKA = 1123;

/** Obsah, který se nevejde na jednu stranu, se celý o kousek zmenší. */
export function vejdiSe(list: HTMLElement): number {
  let k = 1;
  const cv = list.firstElementChild as HTMLElement;
  for (; k < 1.6; k += 0.04) {
    cv.style.width = `${SIRKA * k}px`;
    cv.style.height = 'auto';
    if (cv.scrollHeight <= VYSKA * k + 0.5) break;
  }
  cv.style.height = `${VYSKA * k}px`;
  return k;
}
