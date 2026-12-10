#!/usr/bin/env bash
# Construit le site (GitHub Pages, adresse /muscu/) dans dist/.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
npx expo export --platform web --output-dir dist
python3 scripts/postbuild-site.py dist
