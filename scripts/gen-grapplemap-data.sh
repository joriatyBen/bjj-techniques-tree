#!/usr/bin/env bash
# One-time / on-update: build GrappleMap's grapplemap-dbtojs, run it, transform the output.
#
# The GrappleMap C++ toolchain (scons + boost + graphviz + freetype + ftgl) is
# provided here via nix-shell so no system/apt packages are required. If you
# prefer system packages, run GrappleMap's scripts/apt-install-devtools.sh once
# and replace the nix-shell invocation with a plain `scons grapplemap-dbtojs`.
set -euo pipefail

GM_REPO="${GM_REPO:-/home/ben/devcorner/GrappleMap/GrappleMap}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"

BUILD_PKGS="scons gcc boost graphviz freetype ftgl pkg-config libGLU libGL"

echo ">> Building grapplemap-dbtojs via nix-shell"
nix-shell -p $BUILD_PKGS --run "cd '$GM_REPO/src' && scons -j8 grapplemap-dbtojs"

WORK="$(mktemp -d)"
echo ">> Running grapplemap-dbtojs -> $WORK/transitions.js"
( cd "$WORK" && "$GM_REPO/src/grapplemap-dbtojs" --db "$GM_REPO/GrappleMap.txt" --output_dir "$WORK" )

echo ">> Transforming"
node "$HERE/scripts/gen-grapplemap-data.mjs" "$WORK/transitions.js"

rm -rf "$WORK"
echo ">> Done."
