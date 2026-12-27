#!/bin/sh
# pictures.sh <folder> <name>: writes small copies of the screenshots into the log, as text. Then they can be seen from anywhere the log can be read.
set -eu
T=$(mktemp -d)
for f in "$1"/*.png; do
  [ -f "$f" ] || { echo "No pictures"; exit 0; }
  n=$(basename "$f" .png)
  sips -Z 500 -s format jpeg -s formatOptions 60 "$f" --out "$T/$n.jpg" >/dev/null
  echo "PICTURE-BEGIN $2-$n"
  base64 -b 2000 -i "$T/$n.jpg"
  echo "PICTURE-END"
done
