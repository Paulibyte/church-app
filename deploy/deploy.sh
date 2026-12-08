#!/usr/bin/env bash
# Run on the VPS inside /var/www/church after `git pull`.
set -euo pipefail
npm ci
set -a; . ./.env; set +a
npx drizzle-kit migrate
npm run build
pm2 startOrReload ecosystem.config.cjs && pm2 save
echo "Deployed ✔"
