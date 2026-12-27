#!/bin/bash
# export.sh <archive> <folder>: signs the archive for the App Store, with iCloud if Apple lets us, and without it if not.
# Reads TEAM_ID, APP_BUNDLE_ID, KEY_PATH, KEY_ID and ISSUER_ID.
set -euo pipefail
ARCHIVE="$1"; OUT="$2"; HERE="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; A="$ARCHIVE/Products/Applications/KingOfTheBugs.app"; P=/usr/libexec/PlistBuddy
$P -c 'Add :method string app-store-connect' -c 'Add :destination string export' -c 'Add :signingStyle string automatic' -c "Add :teamID string $TEAM_ID" \
   -c 'Add :uploadSymbols bool true' -c 'Add :manageAppVersionAndBuildNumber bool false' "$T/options.plist" >/dev/null
# An archive without a signature has lost its entitlements. Sign them in by hand ("-" is nobody): the export keeps them, and puts the real signature over it.
# Nobody fills in the $(…) for us here, so do it ourselves: the prefix is the team with a dot.
sign() { codesign --force --sign - --timestamp=none --generate-entitlement-der --entitlements "$1" "$A" 2>/dev/null; }
export_it() {
  rm -rf "$OUT"
  xcodebuild -exportArchive -archivePath "$ARCHIVE" -exportOptionsPlist "$T/options.plist" -exportPath "$OUT" -allowProvisioningUpdates \
    -authenticationKeyPath "$KEY_PATH" -authenticationKeyID "$KEY_ID" -authenticationKeyIssuerID "$ISSUER_ID" > "$T/log" 2>&1 && return 0
  grep -E "error:|EXPORT FAILED" "$T/log" | sort -u | head -20 | sed -E -f "$HERE/ci/hush.sed"; return 1
}
sed -e "s/\$(TeamIdentifierPrefix)/$TEAM_ID./g" -e "s/\$(CFBundleIdentifier)/$APP_BUNDLE_ID/g" "$HERE/App/Resources/KingOfTheBugs.entitlements" > "$T/cloud.plist"
if grep -q '\$(' "$T/cloud.plist"; then echo "::error::Something in the entitlements was not filled in"; exit 1; fi
sign "$T/cloud.plist"
WITH=true
if ! export_it; then
  WITH=false
  echo "::warning title=Without iCloud::Apple would not sign this build with iCloud, so it goes out without: saves stay on the phone. To fix it: developer.apple.com, Identifiers, King of the Bugs, tick iCloud, Save. The next build picks it up."
  $P -c 'Set :KBCloudAvailable false' "$A/Info.plist"
  printf '<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict/></plist>' > "$T/none.plist"
  sign "$T/none.plist"
  export_it || { echo "::error::Apple would not sign the app"; exit 1; }
fi
# Trust nothing: what is in the file that goes to Apple?
mkdir "$T/ipa"; unzip -q "$OUT"/*.ipa -d "$T/ipa"; B="$T/ipa/Payload/KingOfTheBugs.app"
codesign --verify --strict "$B" || { echo "::error::The signature is broken"; exit 1; }
codesign -d --entitlements "$T/got.plist" --xml "$B" 2>/dev/null
HAS=false; if $P -c 'Print :com.apple.developer.ubiquity-kvstore-identifier' "$T/got.plist" >/dev/null 2>&1; then HAS=true; fi
[ "$HAS" = "$WITH" ] && [ "$($P -c 'Print :KBCloudAvailable' "$B/Info.plist")" = "$WITH" ] || { echo "::error::The app and its signature don't agree about iCloud"; exit 1; }
echo "Signed. iCloud: $WITH"
rm -rf "$T"
