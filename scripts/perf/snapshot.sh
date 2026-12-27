#!/usr/bin/env bash
# Freeze the current .next build under a name so several variants can be raced.
# usage: scripts/perf/snapshot.sh <name>   ->  .perf/builds/<name>
set -euo pipefail
cd "$(dirname "$0")/../.."
dest=".perf/builds/$1"
rm -rf "$dest" && mkdir -p "$dest"
cp -r .next "$dest/.next" && rm -rf "$dest/.next/cache"
cp -r public next.config.ts package.json "$dest/"
ln -s "$PWD/node_modules" "$dest/node_modules"
echo "$dest"
