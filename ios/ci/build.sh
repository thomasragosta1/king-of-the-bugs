#!/bin/bash
# build.sh <simulator>: starts the simulator, and builds the app and its tests for it. Reads KB_SITE.
set -uo pipefail
[ -n "$1" ] || exit 1   # simulator.py has said what is missing
# Without this the simulator thinks it has a real keyboard, and never shows the one on the screen
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
xcrun simctl boot "$1" 2>/dev/null || true
xcodebuild build-for-testing \
  -project ios/KingOfTheBugs.xcodeproj -scheme KingOfTheBugs -destination "id=$1" -derivedDataPath "$RUNNER_TEMP/build" \
  KB_SITE="$KB_SITE" CODE_SIGN_STYLE=Manual CODE_SIGN_IDENTITY=- DEVELOPMENT_TEAM= 2>&1 | tee "$RUNNER_TEMP/build.log" \
  | grep --line-buffered -E "(error|warning): |TEST BUILD"
STATUS=${PIPESTATUS[0]}
[ "$STATUS" = 0 ] || tail -80 "$RUNNER_TEMP/build.log"
exit $STATUS
