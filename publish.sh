#!/usr/bin/env bash
# Package the tested single-file build and downloads for GitHub Pages.
set -euo pipefail
test -s dist/index.html
cp -R artifacts dist/
archive="$(mktemp -d)/digital-services-demo.zip"
zip -q "$archive" dist/index.html dist/finland/index.html LICENSE docs/notices.md artifacts/*
unzip -tq "$archive"
mv "$archive" dist/digital-services-demo.zip
