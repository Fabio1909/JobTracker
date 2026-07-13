#!/usr/bin/env bash
set -e

./build.sh

APP="dist/JobTracker.app"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS"

cp dist/job-tracker "$APP/Contents/MacOS/job-tracker"
chmod +x "$APP/Contents/MacOS/job-tracker"

cat > "$APP/Contents/Info.plist" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleExecutable</key>
    <string>job-tracker</string>
    <key>CFBundleIdentifier</key>
    <string>com.jobtracker.app</string>
    <key>CFBundleName</key>
    <string>Job Tracker</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0</string>
    <key>NSHighResolutionCapable</key>
    <true/>
</dict>
</plist>
EOF

echo "App bundle at $APP"
