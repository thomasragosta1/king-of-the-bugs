#!/bin/bash
# The newest Xcode on this Mac that isn't a beta or a candidate, and the project made from project.yml
set -euo pipefail
# Real folders only: a candidate also has a link with a name like a finished one
XC=$(find /Applications -maxdepth 1 -type d -name 'Xcode_[0-9]*.app' | grep -v -i -E 'beta|rc|candidate' | sort -V | tail -1 || true)
[ -n "$XC" ] || XC=/Applications/Xcode.app
sudo xcode-select -s "$XC/Contents/Developer"
xcodebuild -version
command -v xcodegen >/dev/null || brew install --quiet xcodegen
cd "$(dirname "$0")/.."
xcodegen generate --quiet
echo "Project made."
