#!/bin/sh
# pictures.sh <folder> <name>: writes small copies of the screenshots into the log, as text. Then they can be seen from anywhere the log can be read.
# Of a few there is a piece in full size as well, to see whether the pixels are sharp.
set -eu
T=$(mktemp -d)
text() { echo "PICTURE-BEGIN $1"; base64 -b 2000 -i "$2"; echo "PICTURE-END"; }
for f in "$1"/*.png; do
  [ -f "$f" ] || { echo "No pictures"; exit 0; }
  n=$(basename "$f" .png)
  sips -Z 1000 -s format jpeg -s formatOptions 60 "$f" --out "$T/$n.jpg" >/dev/null
  text "$2-$n" "$T/$n.jpg"
  case "$n" in *-title|*-world|*-menu|*-world-sideways)
    sips -c 480 640 --cropOffset 300 60 "$f" --out "$T/$n-piece.png" >/dev/null
    sips -s format jpeg -s formatOptions 90 "$T/$n-piece.png" --out "$T/$n-piece.jpg" >/dev/null
    text "$2-$n-piece" "$T/$n-piece.jpg";;
  esac
done
