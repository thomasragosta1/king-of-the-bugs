#!/bin/bash
# The newest Xcode on this Mac that isn't a beta, and the project made from project.yml
set -euo pipefail
XC=$(ls -d /Applications/Xcode_[0-9]*.app 2>/dev/null | grep -v -i -E 'beta|rc' | sort -V | tail -1 || true)
[ -n "$XC" ] || XC=/Applications/Xcode.app
sudo xcode-select -s "$XC/Contents/Developer"
xcodebuild -version
command -v xcodegen >/dev/null || brew install --quiet xcodegen
cd "$(dirname "$0")/.."
xcodegen generate --quiet
echo "Project made."
