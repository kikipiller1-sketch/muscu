import { OFF_USER_AGENT, parseOffProduct, parseOffSearch, productUrl, searchUrl } from '@/domain/off';
import type { Food } from '@/domain/types';

export class OffError extends Error {}

const HEADERS = { 'User-Agent': OFF_USER_AGENT, Accept: 'application/json' };
const searches: number[] = [];

async function getJson(url: string): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: controller.signal });
    if (res.status === 404) return null;
    if (!res.ok) throw new OffError(`Open Food Facts ne répond pas (erreur ${res.status}). Réessaie dans un moment.`);
    return await res.json();
  } catch (e) {
    if (e instanceof OffError) throw e;
    throw new OffError('Pas de connexion : la recherche en ligne ne fonctionne pas. Tes aliments récents et favoris restent disponibles.');
  } finally {
    clearTimeout(timer);
  }
}

/** Recherche en ligne, limitée à 10 par minute comme le demande Open Food Facts. */
export async function searchFoods(query: string): Promise<Food[]> {
  const now = Date.now();
  while (searches.length && now - searches[0] > 60000) searches.shift();
  if (searches.length >= 10) {
    const wait = Math.ceil((60000 - (now - searches[0])) / 1000);
    throw new OffError(`Trop de recherches d'affilée. Réessaie dans ${wait} s.`);
  }
  searches.push(now);
  return parseOffSearch(await getJson(searchUrl(query)));
}

/** Produit par code-barres : `null` s'il est inconnu ou sans valeurs nutritionnelles. */
export async function fetchProduct(code: string): Promise<Food | null> {
  const json = await getJson(productUrl(code));
  if (!json || json.status === 0) return null;
  return parseOffProduct({ code, ...json.product });
}
