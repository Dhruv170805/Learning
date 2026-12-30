#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DIST_DIR="$APP_DIR/dist"
APP_BUNDLE="$DIST_DIR/17Cadence.app"
CONTENTS_DIR="$APP_BUNDLE/Contents"
MACOS_DIR="$CONTENTS_DIR/MacOS"
RESOURCES_DIR="$CONTENTS_DIR/Resources"

rm -rf "$APP_BUNDLE" "$DIST_DIR/Cadence.app"
mkdir -p "$MACOS_DIR" "$RESOURCES_DIR"

cat > "$CONTENTS_DIR/Info.plist" << 'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key>
  <string>17Cadence</string>
  <key>CFBundleDisplayName</key>
  <string>17Cadence</string>
  <key>CFBundleIdentifier</key>
  <string>studio.17bugs.cadence</string>
  <key>CFBundleVersion</key>
  <string>0.1.0</string>
  <key>CFBundleShortVersionString</key>
  <string>0.1.0</string>
  <key>CFBundleExecutable</key>
  <string>17Cadence</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>LSMinimumSystemVersion</key>
  <string>12.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
PLIST

cat > "$MACOS_DIR/17Cadence" << LAUNCHER
#!/usr/bin/env bash
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:\$PATH"
APP_DIR="$APP_DIR"
URL="http://localhost:3005"

mkdir -p "\$APP_DIR/data"

if ! curl -sf "\$URL" >/dev/null 2>&1; then
  cd "\$APP_DIR"
  nohup ./node_modules/.bin/next start --port 3005 > "\$APP_DIR/data/server.log" 2>&1 &
  for _ in \$(seq 1 30); do
    if curl -sf "\$URL" >/dev/null 2>&1; then
      break
    fi
    sleep 0.5
  done
fi

if [ -d "/Applications/Google Chrome.app" ]; then
  open -na "Google Chrome" --args --app="\$URL"
elif [ -d "/Applications/Brave Browser.app" ]; then
  open -na "Brave Browser" --args --app="\$URL"
elif [ -d "/Applications/Microsoft Edge.app" ]; then
  open -na "Microsoft Edge" --args --app="\$URL"
else
  open "\$URL"
fi
LAUNCHER

chmod +x "$MACOS_DIR/17Cadence"
echo "Built standalone macOS app: $APP_BUNDLE"
