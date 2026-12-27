#!/bin/bash
# why.sh <simulator>: what WebKit and iOS wrote when they ended a page's process. The app itself only hears that it is gone.
xcrun simctl spawn "$1" log show --last 25m --style compact --predicate '(subsystem == "com.apple.WebKit" AND (eventMessage CONTAINS[c] "terminat" OR eventMessage CONTAINS[c] "crash" OR eventMessage CONTAINS[c] "exceeded" OR eventMessage CONTAINS[c] "memory limit")) OR (process == "runningboardd" AND eventMessage CONTAINS "WebContent" AND (eventMessage CONTAINS[c] "terminat" OR eventMessage CONTAINS[c] "kill" OR eventMessage CONTAINS[c] "expire" OR eventMessage CONTAINS[c] "exited"))' 2>/dev/null \
  | grep -v "TerminationWatchdog\|canTerminateAuxiliaryProcess\|MobileSafari" | tail -80 | cut -c1-420
