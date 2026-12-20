#!/usr/bin/env bash
# Run from a clean checkout after signing in with git write access.
set -euo pipefail
repo=https://github.com/jgmikael/proactive-digital-services.git
npm ci
npm test
npm run build
npm run e2e
target=$(mktemp -d)
git clone --branch gh-pages --single-branch "$repo" "$target"
cp dist/index.html "$target/index.html"
cp -R artifacts "$target/"
touch "$target/.nojekyll"
git -C "$target" add index.html artifacts .nojekyll
if ! git -C "$target" diff --cached --quiet; then
 git -C "$target" commit -m "Publish tested demo from $(git rev-parse --short HEAD)"
 git -C "$target" push origin gh-pages
fi
