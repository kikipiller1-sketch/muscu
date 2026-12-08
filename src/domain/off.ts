import type { Food } from './types';

export const OFF_USER_AGENT = 'Muscu/1.0 (app personnelle)';
export const OFF_CREDIT = 'Données alimentaires : Open Food Facts (licence ODbL)';

const FIELDS = 'code,product_name,product_name_fr,brands,nutriments,serving_quantity';

export const productUrl = (code: string) =>
  `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`;

export const searchUrl = (q: string) =>
  `https://search.openfoodfacts.org/search?q=${encodeURIComponent(q.trim())}&langs=fr&page_size=25&fields=${FIELDS}`;

function num(v: unknown): number | undefined {
  const n = typeof v === 'string' ? Number(v.replace(',', '.')) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

function brandOf(raw: unknown): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : typeof raw === 'string' ? raw.split(',')[0] : undefined;
  if (typeof first !== 'string') return undefined;
  const clean = first.replace(/^[a-z]{2}:/, '').replace(/-/g, ' ').trim();
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : undefined;
}

/** Convertit un produit Open Food Facts. `null` si aucune valeur nutritionnelle exploitable. */
export function parseOffProduct(p: any): Food | null {
  if (!p || typeof p !== 'object') return null;
  const n = p.nutriments ?? {};
  const kj = num(n['energy-kj_100g']) ?? num(n['energy_100g']);
  const kcalRaw = num(n['energy-kcal_100g']) ?? (kj !== undefined ? kj / 4.184 : undefined);
  const protein = num(n['proteins_100g']);
  const carbs = num(n['carbohydrates_100g']);
  const fat = num(n['fat_100g']);
  if (kcalRaw === undefined && protein === undefined && carbs === undefined && fat === undefined) return null;
  const code = String(p.code ?? '').trim();
  const name = [p.product_name_fr, p.product_name].find((x) => typeof x === 'string' && x.trim())?.trim() ?? `Produit ${code}`;
  const p0 = protein ?? 0;
  const c0 = carbs ?? 0;
  const f0 = fat ?? 0;
  return {
    key: `off:${code}`,
    barcode: code,
    name,
    brand: brandOf(p.brands),
    source: 'off',
    per100: { kcal: round1(kcalRaw ?? p0 * 4 + c0 * 4 + f0 * 9), protein: p0, carbs: c0, fat: f0 },
    servingG: num(p.serving_quantity) || undefined,
  };
}

/** Résultats de recherche (search-a-licious `hits` ou ancienne API `products`). */
export function parseOffSearch(json: any): Food[] {
  const list: unknown[] = Array.isArray(json?.hits) ? json.hits : Array.isArray(json?.products) ? json.products : [];
  return list.map(parseOffProduct).filter((f): f is Food => f !== null && !!f.barcode);
}
