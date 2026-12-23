#!/bin/sh
# tools/bl.sh art/people.py [names...]   quiet Blender run
f=$1; shift; /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P "$f" -- "$@" 2>&1 | grep -vE "INFO|^$|^Blender|Read prefs|quit" | tail -${TAIL:-25}
