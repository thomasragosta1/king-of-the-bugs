#!/bin/bash
# calm.sh [seconds]: waits until this Mac has time for the tests, and has had it for that long.
# A new simulator spends its first minutes setting itself up. On a rented Mac the load then goes over 200: a tap arrives seconds late, a swipe loses its speed,
# and a process can wait a minute for its turn. The tests are about the game and not about that, so they begin when it is over, or after ten minutes.
# An iOS that was only just downloaded begins late: calm after 90 seconds, a load of 170 for the next hour. So it can be asked to look twice.
CORES=$(sysctl -n hw.ncpu); LONG=$((${1:-0} / 10)); CALM=0
for i in $(seq 0 $((60 + LONG))); do
  LOAD=$(sysctl -n vm.loadavg | awk '{ print int($2) }')
  if [ "$LOAD" -gt $((CORES * 8)) ]; then CALM=0; elif [ "$CALM" -ge "$LONG" ]; then break; else CALM=$((CALM + 1)); fi
  if [ $((i % 6)) = 0 ]; then echo "load $LOAD on $CORES cores. The busiest: $(ps -Aro pcpu,comm | sed -n 2,6p | awk '{ n = split($0, a, "/"); print $1 "% " a[n] }' | paste -sd , -)"; fi
  sleep 10
done
echo "PROBE the Mac: load $LOAD on $CORES cores after $((i * 10)) s of waiting"
