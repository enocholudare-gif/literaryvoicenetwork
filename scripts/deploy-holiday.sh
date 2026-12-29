#!/bin/bash
set -eu
repo="$HOME/repositories/literaryvoicenetwork"
app="$HOME/literaryvoice"
page=src/app/page.tsx
intro=src/components/home/HolidayWelcome.tsx
cd "$repo"
[[ "$(pwd -P)" == "$repo" && -d "$app" && ! -L "$app" ]] || exit 1
for dir in src src/app src/components src/components/home; do
  [[ -d "$app/$dir" && ! -L "$app/$dir" ]] || exit 1
done
[[ -f "$app/$page" && ! -L "$app/$page" && ! -L "$app/$intro" ]] || exit 1
if [[ -e "$app/$intro" ]] && ! cmp -s "$intro" "$app/$intro"; then
  echo "Holiday component differs. Stopping."; exit 1
fi
if ! cmp -s "$page" "$app/$page"; then
  sed '/^import { HolidayWelcome } from /d; /<HolidayWelcome \/>/d' "$page" | tr -d '\r' | cmp -s - <(tr -d '\r' < "$app/$page") || {
    echo "Homepage differs. No files changed."; exit 1
  }
fi
work=$(mktemp -d "$app/.holiday-XXXXXXXX")
trap 'rm -f "$work/page" "$work/intro"; rmdir "$work"' EXIT
cp "$intro" "$work/intro"
cp "$page" "$work/page"
mv "$work/intro" "$app/$intro"
mv "$work/page" "$app/$page"
echo "Holiday source installed. Run the Node app build and restart after success."
