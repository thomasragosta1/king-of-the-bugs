#!/bin/bash
# launch.sh <simulator> <folder for pictures> [seconds]: opens the app the way a player does, with nothing switched on for the tests, and films it.
# film.swift looks at every picture of the film. Leaves with 1 if there was a white flash, no launch picture, or the app died.
set -euo pipefail
S="$1"; OUT="$2"; LONG="${3:-12}"; ID=com.kingofthebugs.game; HERE="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"
xcrun simctl terminate "$S" "$ID" 2>/dev/null || true
sleep 2
set -m   # without this a program in the background doesn't hear the Ctrl-C that ends the film
xcrun simctl io "$S" recordVideo --codec h264 --force "$T/film.mp4" > "$T/camera" 2>&1 & CAMERA=$!
set +m
for _ in $(seq 60); do grep -q "Recording started" "$T/camera" && break; sleep 0.5; done
PID=$(xcrun simctl launch "$S" "$ID" | awk '{print $NF}')
sleep "$LONG"
ALIVE=true; kill -0 "$PID" 2>/dev/null || ALIVE=false   # a simulator's apps are ordinary programs of this Mac
kill -INT "$CAMERA"; wait "$CAMERA" || true
xcrun simctl terminate "$S" "$ID" 2>/dev/null || true
[ "$ALIVE" = true ] || { echo "error: the app is gone $LONG seconds after it was opened"; exit 1; }
# What the app wrote about it: when it asked for the page, how long files and iCloud took, when the first picture was there
xcrun simctl spawn "$S" log show --last $((LONG + 20))s --style compact --predicate "subsystem == \"$ID\"" 2>/dev/null | grep "$ID" | sed -E 's/^[0-9-]+ ([0-9:.]+).*\[[^]]*\] /PROBE start: \1 /' || true
swift "$HERE/film.swift" "$T/film.mp4" "$OUT"
rm -rf "$T"
