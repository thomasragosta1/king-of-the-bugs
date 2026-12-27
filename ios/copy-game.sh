#!/bin/sh
# Build phase: puts the game into the app, as App.app/game. Only what the game needs to run: no docs, no tools, no website pages.
set -eu
FROM="$SRCROOT/.."
TO="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/game"
case "$TO" in */*.app/game) ;; *) echo "error: that is not inside an app: $TO"; exit 1;; esac
rm -rf "$TO"
mkdir -p "$TO"
for f in index.html style.css js assets; do cp -R "$FROM/$f" "$TO/$f"; done
# Finder's litter, and anything else that begins with a dot
find "$TO" -name '.*' ! -path "$TO" -prune -exec rm -rf {} +
# The game plays its own music. A recording has no business in the app, see docs/APP.md
find "$TO" -type f \( -iname '*.mp3' -o -iname '*.m4a' -o -iname '*.wav' -o -iname '*.ogg' -o -iname '*.aac' -o -iname '*.flac' \) -exec rm -f {} +
if [ -n "$(find "$TO" -type l)" ]; then echo "error: there is a link in the game's files, and links are not allowed out of the app"; exit 1; fi
echo "The game: $(find "$TO" -type f | wc -l | tr -d ' ') files"
