/** Místa, kde se nemluví německy. Ostatní místa ve Švýcarsku bereme jako německá a jazyk jde ručně změnit. */
const FR = ['verbier', 'geneve', 'zeneva', 'geneva', 'genf', 'lausanne', 'montreux', 'vevey', 'crans-montana', 'crans montana', 'nendaz', 'villars', 'leysin', 'champery', 'neuchatel', 'zinal', 'grimentz', 'les diablerets', 'chateau-d’oex', 'chateau-d\'oex', 'sion', 'sierre', 'martigny', 'nyon', 'morges', 'yverdon', 'la chaux-de-fonds', 'delemont', 'ovronnaz', 'veysonnaz', 'gruyeres', 'bulle'];
const IT = ['lugano', 'locarno', 'ascona', 'bellinzona', 'mendrisio', 'chiasso', 'airolo', 'poschiavo', 'brissago', 'minusio', 'gambarogno'];
export function jazykMista(obec: string): 1 | 2 | 3 {
  const o = obec.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return FR.includes(o) ? 2 : IT.includes(o) ? 3 : 1;
}
