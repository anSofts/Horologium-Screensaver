#!/bin/sh
# Reports every opening of the Options sheet and whether System Settings really showed it.
# Usage: tools/screensaver/options-log.sh [period, default 1h]
/usr/bin/log show --last "${1:-1h}" --style compact --info --debug --predicate 'process == "legacyScreenSaver" AND (eventMessage CONTAINS "Horologium settings configureSheet entered" OR (eventMessage CONTAINS "BKSHIDEventDeliveryPolicyObserver" AND eventMessage CONTAINS "was:none"))' 2>/dev/null |
awk '
function seconds(t,  p) { split(t, p, ":"); return p[1]*3600 + p[2]*60 + p[3] }
function close_open() { if (open != "") { print open "  NOT SHOWN"; failed++; open = "" } }
/configureSheet entered/ { close_open(); open = $1 " " $2; at = seconds($2); total++; next }
/was:none/ && open != "" { if (seconds($2) - at < 3) { print open "  shown"; open = "" } }
END { close_open(); printf "%d openings, %d not shown\n", total, failed }'
