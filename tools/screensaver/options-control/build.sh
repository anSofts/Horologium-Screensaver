#!/bin/sh
# Installs ControlOptions.saver for the current user. Remove it from ~/Library/Screen Savers when done.
set -eu
cd "$(dirname "$0")"
bundle="$HOME/Library/Screen Savers/ControlOptions.saver"
mkdir -p "$bundle/Contents/MacOS"
xcrun clang -fobjc-arc -Wall -Werror -mmacosx-version-min=12.0 -bundle -framework Cocoa -framework ScreenSaver ControlSaver.m -o "$bundle/Contents/MacOS/ControlOptions"
cat > "$bundle/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>ControlOptions</string>
<key>CFBundleExecutable</key><string>ControlOptions</string>
<key>CFBundleIdentifier</key><string>it.ansofts.horologium.control-options</string>
<key>CFBundlePackageType</key><string>BNDL</string>
<key>NSPrincipalClass</key><string>ControlOptionsView</string>
</dict></plist>
PLIST
codesign --force --sign - "$bundle"
