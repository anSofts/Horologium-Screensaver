#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
zip="${1:-$PWD/dist/Horologium-macOS.zip}"
output="${2:-$PWD/dist/evidence}"
mkdir -p "$output"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
ditto -x -k "$zip" "$stage"
node probe.mjs "$stage/probe.js"
xcrun clang -O2 -Wall -Werror -Wno-arc-performSelector-leaks -fobjc-arc -framework Cocoa -framework WebKit -framework ScreenSaver -framework QuartzCore -framework IOSurface Test.m -o "$stage/test"
(cd "$output" && /usr/bin/time -l "$stage/test" "$stage/Horologium.saver" "$stage/probe.js")
