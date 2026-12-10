"""Prépare l'export web pour GitHub Pages : écran d'accueil iPhone, manifeste, 404 et .nojekyll."""
import json
import shutil
import sys
from pathlib import Path

BASE = '/muscu/'
dist = Path(sys.argv[1])
root = Path(__file__).resolve().parent.parent

for name in ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']:
    shutil.copy(root / 'assets' / 'site' / name, dist / name)

manifest = {
    'name': 'Muscu',
    'short_name': 'Muscu',
    'description': 'Séances, repas et progrès.',
    'lang': 'fr',
    'start_url': BASE,
    'scope': BASE,
    'display': 'standalone',
    'background_color': '#F3F4F1',
    'theme_color': '#1E5AA8',
    'icons': [
        {'src': f'{BASE}icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
        {'src': f'{BASE}icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
        {'src': f'{BASE}icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
    ],
}
(dist / 'manifest.webmanifest').write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding='utf-8')

head = f'''
<link rel="manifest" href="{BASE}manifest.webmanifest">
<link rel="apple-touch-icon" href="{BASE}apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Muscu">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="description" content="Muscu : programme, séance en direct avec chrono de repos, repas et progrès.">
'''
index = dist / 'index.html'
html = index.read_text(encoding='utf-8')
html = html.replace('<html lang="en">', '<html lang="fr">').replace('</head>', head + '</head>', 1)
index.write_text(html, encoding='utf-8')
shutil.copy(index, dist / '404.html')
(dist / '.nojekyll').write_text('')
print('site prêt :', dist)
