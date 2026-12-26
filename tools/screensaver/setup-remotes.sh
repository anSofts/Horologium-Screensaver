#!/bin/sh
# Run once in every clone: origin is this repository, upstream is Horologium and can only be read.
set -eu
cd "$(git rev-parse --show-toplevel)"
ORIGIN=https://github.com/ansofts/Horologium-Screensaver.git
UPSTREAM=https://github.com/ansofts/horologium.git
for pair in "origin $ORIGIN" "upstream $UPSTREAM"; do
  set -- $pair
  git remote set-url "$1" "$2" 2>/dev/null || git remote add "$1" "$2"
done
git remote set-url --push upstream DISABLED
git config remote.pushDefault origin
git config remote.upstream.tagOpt --no-tags
hook=$(git rev-parse --git-path hooks/pre-push)
cat > "$hook" <<'HOOK'
#!/bin/sh
# Refuses any push to the Horologium repository, whatever the remote is called.
case "$(printf '%s' "$2" | tr 'A-Z' 'a-z')" in
  *ansofts/horologium|*ansofts/horologium.git|*ansofts/horologium/)
    echo "Push to Horologium refused: it is the read-only upstream of this repository." >&2
    exit 1 ;;
esac
HOOK
chmod +x "$hook"
git remote -v
