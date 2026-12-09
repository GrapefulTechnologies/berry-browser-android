#!/usr/bin/env bash
D="$HOME/.berry_browser_data"
pgrep -f "http.server 48920" >/dev/null || nohup python3 -m http.server 48920 --bind localhost --directory "$D" </dev/null >/dev/null 2>&1 &
sleep 0.5
BIN=$(command -v ungoogled-chromium || command -v chromium || command -v chromium-browser)
exec "$BIN" --user-data-dir="$D/chromium_real" --load-extension="$D/berry_theme_ext" --class="BerryBrowser" --no-first-run "${@:-http://localhost:48920/home.html}"
