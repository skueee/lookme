#!/bin/bash
set -euo pipefail

rm -rf temp
mkdir -p temp web-ext-artifacts

rsync -a \
  --exclude='.git' \
  --exclude='temp' \
  --exclude='web-ext-artifacts' \
  --filter=':- .gitignore' \
  ./ temp/

cd temp
rm -rf .github .zed tests cspell.json eslint.config.js package-lock.json vitest.config.js build.sh CONTRIBUTING.md

npm run build

mv web-ext-artifacts/* ../web-ext-artifacts/
cd ..
rm -rf temp
