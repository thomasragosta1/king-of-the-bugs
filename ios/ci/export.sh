#!/bin/bash
# export.sh <archive> <folder>: signs the archive for the App Store, with iCloud. When Apple says no it tries once more, and then it stops.
#   A build without iCloud goes out only when ALLOW_WITHOUT_ICLOUD is true: the box allow_without_icloud, ticked by hand.
# export.sh <archive> --rehearse: does all of it but Apple's part, on a copy, both with and without iCloud. Needs no key and no team.
# Reads TEAM_ID and APP_BUNDLE_ID, and for Apple's part KEY_PATH, KEY_ID and ISSUER_ID.
set -euo pipefail
ARCHIVE="$1"; OUT="$2"; HERE="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; A="$ARCHIVE/Products/Applications/KingOfTheBugs.app"; P=/usr/libexec/PlistBuddy
$P -c 'Add :method string app-store-connect' -c 'Add :destination string export' -c 'Add :signingStyle string automatic' -c "Add :teamID string $TEAM_ID" \
   -c 'Add :uploadSymbols bool true' -c 'Add :manageAppVersionAndBuildNumber bool false' "$T/options.plist" >/dev/null
# no <what>: codesign's own words, without names, and then ours
no() { [ ! -s "$T/sign.log" ] || head -20 "$T/sign.log" | sed -E -f "$HERE/ci/hush.sed"; echo "::error::$1"; exit 1; }
# An archive without a signature has lost its entitlements. Sign them in by hand ("-" is nobody): the export keeps them, and puts the real signature over it.
sign() { codesign --force --sign - --timestamp=none --generate-entitlement-der --entitlements "$1" "$A" 2>"$T/sign.log" || no "The entitlements could not be written into the app. This is not about your keys."; }
# Nobody fills in the $(…) for us here, so do it ourselves: the prefix is the team with a dot.
STORE="$TEAM_ID.$APP_BUNDLE_ID"
with_icloud() {
  sed -e "s/\$(TeamIdentifierPrefix)/$TEAM_ID./g" -e "s/\$(CFBundleIdentifier)/$APP_BUNDLE_ID/g" "$HERE/App/Resources/KingOfTheBugs.entitlements" > "$T/cloud.plist"
  if grep -q '\$(' "$T/cloud.plist"; then no "Something in the entitlements was not filled in"; fi
  sign "$T/cloud.plist"
}
without_icloud() {
  $P -c 'Set :KBCloudAvailable false' "$A/Info.plist"
  printf '<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict/></plist>' > "$T/none.plist"
  sign "$T/none.plist"
}
# look <app> <true|false>: trust nothing. Is the signature whole, and do it and the app say the same about iCloud?
look() {
  codesign --verify --strict "$1" 2>"$T/sign.log" || no "The signature is broken"
  codesign -d --entitlements - --xml "$1" >"$T/got.plist" 2>"$T/sign.log" || no "The signature could not be read"
  local got="" want=""; [ "$2" = false ] || want="$STORE"
  if [ -s "$T/got.plist" ]; then got=$($P -c 'Print :com.apple.developer.ubiquity-kvstore-identifier' "$T/got.plist" 2>/dev/null) || got=""; fi
  [ "$got" = "$want" ] && [ "$($P -c 'Print :KBCloudAvailable' "$1/Info.plist")" = "$2" ] || no "The app and its signature don't agree about iCloud"
}
export_it() {
  rm -rf "$OUT"
  xcodebuild -exportArchive -archivePath "$ARCHIVE" -exportOptionsPlist "$T/options.plist" -exportPath "$OUT" -allowProvisioningUpdates \
    -authenticationKeyPath "$KEY_PATH" -authenticationKeyID "$KEY_ID" -authenticationKeyIssuerID "$ISSUER_ID" > "$T/log" 2>&1 && return 0
  grep -E "error:|EXPORT FAILED" "$T/log" | sort -u | head -20 | sed -E -f "$HERE/ci/hush.sed"; return 1
}

if [ "$OUT" = --rehearse ]; then
  cp -R "$A" "$T/"; A="$T/KingOfTheBugs.app"   # the archive stays as it is
  with_icloud; look "$A" true
  without_icloud; look "$A" false
  echo "Rehearsed: the entitlements go in and can be read back, with and without iCloud."
  rm -rf "$T"; exit 0
fi

WITH=true
with_icloud
if ! export_it && ! { echo "Once more in half a minute."; sleep 30; export_it; }; then
  if [ "${ALLOW_WITHOUT_ICLOUD:-}" != true ]; then
    echo "::error title=Nothing was uploaded::Apple did not sign the app. The lines above say why. If it was the connection, just run this again. If they name iCloud: developer.apple.com/account, Identifiers, King of the Bugs, tick iCloud, Save, and run this again. If they say 'Cloud signing permission error', the key needs Admin access: make a new team key with Admin and put it into ASC_KEY_ID and ASC_KEY_P8. To go without iCloud, start it by hand with the box allow_without_icloud ticked."
    exit 1
  fi
  WITH=false
  echo "::warning title=Without iCloud::Apple did not sign this build with iCloud, so it goes out without, as you allowed. Saves stay on the phone. The next build tries it with iCloud again."
  without_icloud
  export_it || { echo "::error title=Nothing was uploaded::Apple would not sign the app without iCloud either. The lines above say why."; exit 1; }
fi
mkdir "$T/ipa"; unzip -q "$OUT"/*.ipa -d "$T/ipa"   # the file that goes to Apple, not the one we made it from
look "$T/ipa/Payload/KingOfTheBugs.app" "$WITH"
echo "Signed. iCloud: $WITH"
rm -rf "$T"
