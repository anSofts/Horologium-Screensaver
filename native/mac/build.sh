#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
output="${1:-$PWD/dist}"
mkdir -p "$output"
output=$(cd "$output" && pwd)
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
node schema.mjs "$stage/options.json"
base=(-fobjc-arc -O2 -Wall -Wextra -Werror -Wno-unused-parameter -mmacosx-version-min=12.0 -arch arm64 -arch x86_64 -framework ScreenSaver -framework WebKit -framework Cocoa -framework QuartzCore -framework IOSurface)
for kind in saver app settings; do
    name="Horologium"
    type=BNDL
    principal=HorologiumView
    flags=(-bundle)
    if [[ $kind = app ]]; then
        name="Horologium Preview"
        type=APPL
        principal=NSApplication
        flags=(Preview.m)
    fi
    extension=$kind
    if [[ $kind = settings ]]; then
        name="Horologium Settings"
        type=APPL
        principal=NSApplication
        flags=(Settings.m)
        extension=app
    fi
    bundle="$stage/$name.$extension"
    root="$bundle/Contents"
    mkdir -p "$root/MacOS" "$root/Resources"
    xcrun clang "${base[@]}" "${flags[@]}" Horologium.m -o "$root/MacOS/Horologium"
    cp "$stage/options.json" ../../dist-saver/index.html ../../LICENSE ../../NOTICE ../../THIRD_PARTY_NOTICES.md "$root/Resources/"
    cat > "$root/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>$name</string>
<key>CFBundleExecutable</key><string>Horologium</string>
<key>CFBundleIdentifier</key><string>it.ansofts.horologium.$kind</string>
<key>CFBundlePackageType</key><string>$type</string>
<key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
<key>CFBundleVersion</key><string>20</string>
<key>CFBundleShortVersionString</key><string>2.6.0</string>
<key>NSPrincipalClass</key><string>$principal</string>
<key>NSHighResolutionCapable</key><true/>
<key>LSMinimumSystemVersion</key><string>12.0</string>
</dict></plist>
PLIST
    plutil -lint "$root/Info.plist"
    if [[ -n ${SIGN_IDENTITY:-} ]]; then
        codesign --options runtime --timestamp --sign "$SIGN_IDENTITY" "$bundle"
    else
        codesign --sign - "$bundle"
    fi
    codesign --verify --strict --all-architectures "$bundle"
    lipo -archs "$root/MacOS/Horologium"
done
if [ -f "$stage/options.json" ]; then unlink "$stage/options.json"; fi
cp README.md "$stage/"
ditto -c -k --sequesterRsrc "$stage" "$output/Horologium-macOS.zip"
