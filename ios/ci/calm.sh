#!/bin/bash
# calm.sh: waits until this Mac has time for the tests.
# A new simulator spends its first minutes setting itself up. On a rented Mac the load then goes over 200: a tap arrives seconds late, a swipe loses its speed,
# and a process can wait a minute for its turn. The tests are about the game and not about that, so they begin when it is over, or after ten minutes.
CORES=$(sysctl -n hw.ncpu)
for i in $(seq 0 60); do
  LOAD=$(sysctl -n vm.loadavg | awk '{ print int($2) }')
  [ "$LOAD" -le $((CORES * 3)) ] && break
  if [ $((i % 6)) = 0 ]; then echo "load $LOAD on $CORES cores. The busiest: $(ps -Aro pcpu,comm | sed -n 2,6p | awk '{ n = split($0, a, "/"); print $1 "% " a[n] }' | paste -sd , -)"; fi
  sleep 10
done
echo "PROBE the Mac: load $LOAD on $CORES cores after $((i * 10)) s of waiting"
