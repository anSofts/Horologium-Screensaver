#!/bin/sh
# Reports every opening of the Options sheet and whether it really reached the screen.
# Usage: tools/screensaver/options-log.sh [period, default 1h]
/usr/bin/log show --last "${1:-1h}" --style compact --info --predicate 'process == "legacyScreenSaver" AND eventMessage CONTAINS "Horologium settings presented="' 2>/dev/null |
awk '/presented=[01]/ { total++; ok = /presented=1/; if (!ok) failed++; print $1 " " $2 (ok ? "  shown" : "  NOT SHOWN") }
END { printf "%d openings, %d not shown\n", total, failed }'
