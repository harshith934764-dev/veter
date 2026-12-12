#!/bin/sh
set -eu
node scripts/ipl27.test.cjs
node scripts/ipl27-flow.cjs
mkdir -p /tmp/ipl27-check
npm install --prefix /tmp/ipl27-check --no-audit --no-fund @sparticuz/chromium@131.0.1 puppeteer-core@23.11.1
NODE_PATH=/tmp/ipl27-check/node_modules node scripts/ipl27-browser.cjs
