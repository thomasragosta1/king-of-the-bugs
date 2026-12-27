#!/bin/bash
# check-app.sh <App.app>: is everything in the build, and nothing that shouldn't be?
set -euo pipefail
A="$1"; P=/usr/libexec/PlistBuddy; bad=0
no() { echo "::error::$1"; bad=1; }
[ "$(ls "$A/game" | tr '\n' ' ')" = "assets index.html js style.css " ] || no "game/ holds something else than it should: $(ls "$A/game" | tr '\n' ' ')"
diff -r index.html "$A/game/index.html" && diff -r style.css "$A/game/style.css" && diff -r js "$A/game/js" && diff -r -x '*.mp3' assets "$A/game/assets" || no "the game in the app is not the game in the repository"
[ -z "$(find "$A" -iname '*.mp3' -o -iname '*.m4a' -o -iname '*.wav' -o -iname '*.ogg' -o -iname '*.caf')" ] || no "there is a recording in the app"
[ -f "$A/PrivacyInfo.xcprivacy" ] || no "no privacy manifest"
[ -f "$A/Assets.car" ] || no "no icon"
for k in CFBundleIcons:CFBundlePrimaryIcon:CFBundleIconName UILaunchScreen:UIColorName KBCloudAvailable KBSite ITSAppUsesNonExemptEncryption; do $P -c "Print :$k" "$A/Info.plist" >/dev/null 2>&1 || no "Info.plist has no $k"; done
case "$($P -c 'Print :KBSite' "$A/Info.plist")" in https://*/) ;; *) no "the address of the website is missing";; esac
[ "$($P -c 'Print :MinimumOSVersion' "$A/Info.plist")" = 17.0 ] || no "not for iOS 17.0"
[ "$($P -c 'Print :UIDeviceFamily' "$A/Info.plist" | tr -dc 0-9)" = 1 ] || no "not for the iPhone alone"
if grep -a -q 'const r=q=>{const e=document.querySelector' "$A/KingOfTheBugs"; then no "the tests' back door is in the real app"; fi
[ ! -d "$A/PlugIns" ] && [ ! -d "$A/Frameworks" ] || no "there is something in the app that nobody put there: $(ls "$A/PlugIns" "$A/Frameworks" 2>/dev/null)"
echo "Version $($P -c 'Print :CFBundleShortVersionString' "$A/Info.plist") ($($P -c 'Print :CFBundleVersion' "$A/Info.plist")), $(du -sh "$A" | cut -f1 | tr -d ' ')"
exit $bad
