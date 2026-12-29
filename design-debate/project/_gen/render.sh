#!/bin/sh
# usage: render.sh Board-name (without .dc.html) width height
cd /c/Projects/CircleAI/design-debate/project
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --hide-scrollbars --virtual-time-budget=6000 --window-size=$2,$3 --screenshot="C:/Projects/CircleAI/docs/build/shots-pi/2026-12-26-wlgaps/mock-$1.png" "file:///C:/Projects/CircleAI/design-debate/project/$1.dc.html" 2>&1 | tail -1
