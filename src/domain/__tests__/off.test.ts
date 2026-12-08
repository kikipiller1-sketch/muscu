import product from '../__fixtures__/off-product.json';
import search from '../__fixtures__/off-search.json';
import { parseOffProduct, parseOffSearch, productUrl, searchUrl } from '../off';

test('parses a real product (Nutella)', () => {
  expect(parseOffProduct(product.product)).toEqual({
    key: 'off:3017620422003', barcode: '3017620422003', name: 'Nutella', brand: 'Ferrero', source: 'off',
    per100: { kcal: 539, protein: 6.3, carbs: 57.5, fat: 30.9 }, servingG: undefined,
  });
});

test('converts kJ when kcal is missing and accepts numeric strings', () => {
  const f = parseOffProduct({ code: '1', product_name: 'X', nutriments: { energy_100g: 418.4, proteins_100g: '10' } });
  expect(f?.per100).toEqual({ kcal: 100, protein: 10, carbs: 0, fat: 0 });
  const g = parseOffProduct({ code: '2', product_name: 'Y', nutriments: { 'energy-kj_100g': '836.8' } });
  expect(g?.per100.kcal).toBe(200);
});

test('prefers the French name and falls back to the barcode', () => {
  expect(parseOffProduct({ code: '3', product_name: 'Yogurt', product_name_fr: 'Yogourt', nutriments: { 'energy-kcal_100g': 60 } })?.name).toBe('Yogourt');
  expect(parseOffProduct({ code: '4', product_name: '  ', nutriments: { 'energy-kcal_100g': 60 } })?.name).toBe('Produit 4');
});

test('rejects products without any nutrition data', () => {
  expect(parseOffProduct({ code: '5', product_name: 'Vide', nutriments: {} })).toBeNull();
  expect(parseOffProduct({ code: '6', product_name: 'Rien' })).toBeNull();
  expect(parseOffProduct(null)).toBeNull();
});

test('parses search-a-licious hits with brand arrays and serving size', () => {
  const foods = parseOffSearch(search);
  expect(foods).toHaveLength(3);
  expect(foods[0]).toMatchObject({ brand: 'Danone', servingG: 175, name: 'Oikos Yogourt Grec Nature' });
  expect(parseOffSearch({ products: [product.product] })).toHaveLength(1);
  expect(parseOffSearch({})).toEqual([]);
});

test('urls', () => {
  expect(searchUrl('yogourt nature')).toMatch(/^https:\/\/search\.openfoodfacts\.org\/search\?q=yogourt%20nature&langs=fr/);
  expect(productUrl('301')).toMatch(/^https:\/\/world\.openfoodfacts\.org\/api\/v2\/product\/301\.json\?fields=/);
});
