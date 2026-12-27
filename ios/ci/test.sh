#!/bin/bash
# test.sh <simulator>: all the tests, with what build.sh made. The pictures go to $RUNNER_TEMP/pictures. When a test fails, the log also says what the phone wrote.
set -uo pipefail
[ -n "$1" ] || exit 1   # simulator.py has said what is missing
mkdir -p "$RUNNER_TEMP/pictures"
TEST_RUNNER_SHOTS="$RUNNER_TEMP/pictures" xcodebuild test-without-building \
  -project ios/KingOfTheBugs.xcodeproj -scheme KingOfTheBugs -destination "id=$1" \
  -derivedDataPath "$RUNNER_TEMP/build" -resultBundlePath "$RUNNER_TEMP/tests.xcresult" 2>&1 | tee "$RUNNER_TEMP/test.log" \
  | grep --line-buffered -E "(error|warning): |PROBE|STORY|Test [Cc]ase .*(passed|failed|skipped)|Restarting after|Terminating app|TEST (EXECUTE )?(SUCCEEDED|FAILED)"
STATUS=${PIPESTATUS[0]}
echo "PROBE the Mac after the tests: $(uptime | sed 's/.*load/load/')"
if [ "$STATUS" != 0 ]; then
  echo "---- crash reports ----"
  for f in $(ls -t ~/Library/Logs/DiagnosticReports/*{KingOfTheBugs,WebKit}* 2>/dev/null | head -3); do echo "== $f"; head -c 20000 "$f"; done
  echo "---- what the app wrote ----"
  xcrun simctl spawn "$1" log show --last 20m --style compact --predicate 'subsystem BEGINSWITH "com.kingofthebugs"' 2>/dev/null | grep "\[com.kingofthebugs" | tail -60 | cut -c1-400
  echo "---- why a page ended ----"; "$(dirname "$0")/why.sh" "$1"
  echo "---- the end of the log ----"; tail -80 "$RUNNER_TEMP/test.log"
fi
exit $STATUS
