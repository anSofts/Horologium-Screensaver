#!/bin/bash
# One archive for each system, in release/. Needs a Mac with Mono (see native/windows/README.md).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
version=$(node -p "require('./package.json').version")
out="$PWD/release"
rm -rf "$out"
mkdir -p "$out"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
npm run build:saver
native/mac/build.sh
node native/windows/build.mjs
python3 native/linux/build.py
notices=(LICENSE NOTICE THIRD_PARTY_NOTICES.md)

mkdir "$stage/mac"
ditto -x -k native/mac/dist/Horologium-macOS.zip "$stage/mac"
cp "${notices[@]}" "$stage/mac/"
ditto -c -k --sequesterRsrc "$stage/mac" "$out/Horologium-Screensaver-$version-macOS.zip"

mkdir "$stage/windows"
cp native/windows/.build/Horologium-Setup.exe "${notices[@]}" "$stage/windows/"
cp native/windows/README.md "$stage/windows/README.txt"
(cd "$stage/windows" && zip -qrX "$out/Horologium-Screensaver-$version-Windows.zip" .)

tar xzf native/linux/dist/Horologium-Linux.tar.gz -C "$stage"
(cd "$stage" && zip -qrX "$out/Horologium-Screensaver-$version-Linux.zip" Horologium-Linux)
(cd "$out" && shasum -a 256 ./*.zip)
