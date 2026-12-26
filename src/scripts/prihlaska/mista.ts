/** Místa, kde se nemluví německy. Ostatní místa ve Švýcarsku bereme jako německá a jazyk jde ručně změnit. */
const FR = ['verbier', 'geneve', 'zeneva', 'geneva', 'genf', 'lausanne', 'montreux', 'vevey', 'crans-montana', 'crans montana', 'nendaz', 'villars', 'leysin', 'champery', 'neuchatel', 'zinal', 'grimentz', 'les diablerets', 'chateau-d’oex', 'chateau-d\'oex', 'sion', 'sierre', 'martigny', 'nyon', 'morges', 'yverdon', 'la chaux-de-fonds', 'delemont', 'ovronnaz', 'veysonnaz', 'gruyeres', 'bulle', 'fribourg', 'anzere', 'saint-luc', 'chandolin', 'evolene', 'arolla', 'thyon', 'haute-nendaz', 'la tzoumaz', 'champex', 'champex-lac', 'villars-sur-ollon', 'aigle', 'renens', 'pully', 'rolle', 'gland', 'carouge', 'meyrin', 'vernier', 'porrentruy', 'saignelegier', 'moutier', 'le locle', 'monthey', 'conthey'];
const IT = ['lugano', 'locarno', 'ascona', 'bellinzona', 'mendrisio', 'chiasso', 'airolo', 'poschiavo', 'brissago', 'minusio', 'gambarogno', 'losone', 'tenero', 'paradiso', 'biasca', 'melide', 'morcote', 'caslano', 'agno'];
export function jazykMista(obec: string): 1 | 2 | 3 {
  // „1936 Verbier“ i „Verbier, Valais“
  const o = obec.replace(/^[\s\d]+|[,(/].*$/g, '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return FR.includes(o) ? 2 : IT.includes(o) ? 3 : 1;
}
