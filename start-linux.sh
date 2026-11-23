#!/bin/bash
cd "$(dirname "$0")" || exit 1
# No usage reports from Next.js to Vercel.
export NEXT_TELEMETRY_DISABLED=1

fail() {
  echo
  echo "$1"
  echo "Press Enter to close this window."
  read -r _
  exit 1
}

if ! command -v node >/dev/null 2>&1 || ! node -e "var v=process.versions.node.split('.').map(Number);process.exit(v[0]>22||(v[0]==22&&v[1]>=12)?0:1)"; then
  (xdg-open https://nodejs.org/ || true) >/dev/null 2>&1
  fail "PortfolioForge needs Node.js 22.12 or newer, and it is missing or too old on this computer. The Node.js download page opens now. Install the LTS version, then double-click this file again."
fi

if node -e "var s=require('net').connect(3200,'127.0.0.1');s.on('connect',function(){process.exit(0)});s.on('error',function(){process.exit(1)})"; then
  fail "Port 3200 is already in use. PortfolioForge may already be running: open http://127.0.0.1:3200 in your browser. If not, close the program that uses port 3200 and try again."
fi

PNPM=(pnpm)
if ! command -v pnpm >/dev/null 2>&1; then
  command -v corepack >/dev/null 2>&1 && corepack enable
fi
if ! command -v pnpm >/dev/null 2>&1; then
  echo "Installing pnpm 12.5.1 (the tool that runs PortfolioForge) for this computer..."
  npm install -g pnpm@12.5.1 || true
fi
command -v pnpm >/dev/null 2>&1 || PNPM=(npx pnpm@12.5.1)
# An older pnpm may fail the install; say so before it starts.
PV=$("${PNPM[@]}" --version 2>/dev/null || true)
case "$PV" in
  12.* | "") ;;
  *) echo "Note: this computer has pnpm $PV. PortfolioForge uses 12.5.1. If the install fails, run: npm install -g pnpm@12.5.1" ;;
esac

# .modules.yaml is written when an install ends: an install that stopped half way runs again.
if [ ! -f node_modules/.modules.yaml ]; then
  echo "First run: installing PortfolioForge. This can take a few minutes."
  "${PNPM[@]}" install --frozen-lockfile || fail "The install failed. Read the lines above. If you cannot fix it, copy them into a new issue on the PortfolioForge GitHub page."
fi

echo "Starting the builder. A browser tab opens when it is ready."
echo "Keep this window open while you work. Close it to stop PortfolioForge."
(
  for _ in $(seq 1 120); do
    if node -e "require('http').get('http://127.0.0.1:3200',()=>process.exit(0)).on('error',()=>process.exit(1))"; then xdg-open http://127.0.0.1:3200 >/dev/null 2>&1; break; fi
    sleep 2
  done
) &
"${PNPM[@]}" dev:builder || fail "PortfolioForge stopped with an error. Read the lines above. If you cannot fix it, copy them into a new issue on the PortfolioForge GitHub page."
