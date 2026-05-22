#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
VERSION=$(grep '"version"' PlaySnip/manifest.json | head -1 | sed 's/.*"\([^"]*\)".*/\1/')
OUT="PlaySnip-${VERSION}.zip"
rm -f "$OUT"
zip -r "$OUT" PlaySnip -x "*.DS_Store"
echo "Created $OUT ($(du -h "$OUT" | cut -f1))"
