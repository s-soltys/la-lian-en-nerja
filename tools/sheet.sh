#!/bin/sh
# tools/sheet.sh out.png a.png b.png ... : contact sheet, two across
out=$1; shift; n=$#; i=0; in=""; sc=""; lay=""; ids=""
for f in "$@"; do in="$in -i $f"; sc="$sc[$i]scale=1000:-1[s$i];"; ids="$ids[s$i]"; x=$(( (i % 2) * 1000 )); y=$(( (i / 2) * 562 )); lay="$lay${lay:+|}${x}_${y}"; i=$((i+1)); done
ffmpeg -y -loglevel error $in -filter_complex "$sc${ids}xstack=inputs=$n:layout=$lay:fill=white" "$out"
