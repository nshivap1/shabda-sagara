#!/bin/sh
# Fetches the four source repositories at the commits the pack was built from, into $KOSHA_WORK/src (about 2.3 GB).
# They are data only: nothing in them is executed. They are never committed to this repository.
# NOTE: written from the remotes and commits of the working clones; this script itself has not been run end to end.
set -eu
W="${KOSHA_WORK:-/home/claude/kosha-work}"
mkdir -p "$W/src" "$W/tmp"
get() {  # get <directory> <url> <commit>
  if [ ! -d "$W/src/$1/.git" ]; then git clone --no-checkout "$2" "$W/src/$1"; fi
  git -C "$W/src/$1" fetch --quiet origin "$3" || git -C "$W/src/$1" fetch --quiet origin
  git -C "$W/src/$1" checkout --quiet "$3"
}
get samsaadhanii_scl  https://github.com/samsaadhanii/scl           7ed0d49    # Amarakośa knowledge net (GPL-2 repository)
get ashtadhyayi-data  https://github.com/ashtadhyayi-com/data       1ad4bfd    # kosha/, shabda/, dhatu/ (credit ashtadhyayi.com)
get csl-orig          https://github.com/sanskrit-lexicon/csl-orig  6fc1ae9    # v02/mw, v02/ap90 (CC BY-NC-SA 3.0: lookup only)
get dcs               https://github.com/OliverHellwig/sanskrit     8aeed5a1   # dcs/data (CC BY 4.0)
echo "sources are in $W/src"
