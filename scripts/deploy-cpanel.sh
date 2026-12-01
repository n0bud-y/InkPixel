#!/usr/bin/env bash
# Deploys the live site on the cPanel server (Node.js app): pulls the latest code, installs the
# packages, builds, completes the self-contained server in .next/standalone (Next.js leaves the
# static files and public/ out of it), copies it to live/ (where the app runs), and restarts the app.
#
# The app runs from live/ (startup file live/server.js), not from .next: `next build` deletes .next
# when it starts, so a build that fails half-way (e.g. killed for using too much memory, 20 Nov
# 2026) used to take the site down. live/ is only replaced once a build has succeeded.
#
# Usage, in cPanel → Terminal:   bash ~/<application root>/scripts/deploy-cpanel.sh
# or just `git pull`, once the server runs it after each pull (git config core.hooksPath .githooks).
# One-time setup (docs/README.md → Deploying): .env.production with the Contentful keys in the
# application root, and the app's startup file set to live/server.js.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"

# The app's Node.js environment (cPanel's Setup Node.js App), unless one is already active.
if [ -z "${VIRTUAL_ENV:-}" ]; then
  activate=$(ls -d "$HOME/nodevenv/${root#"$HOME"/}"/*/bin/activate 2>/dev/null | sort -V | tail -1 || true)
  if [ -z "$activate" ]; then
    echo "Could not find this app's Node.js environment. Run the 'source .../activate' command shown in Setup Node.js App, then run this again." >&2
    exit 1
  fi
  # cPanel's activate script reads variables that may be unset (CL_VIRTUAL_ENV), so not under set -u.
  set +u
  # shellcheck disable=SC1090
  source "$activate"
  set -u
fi

if [ ! -f .env.production ]; then
  echo "Missing .env.production (the Contentful keys the build needs). See docs/README.md → Deploying." >&2
  exit 1
fi

# SKIP_PULL=1: called by the post-merge hook (.githooks/), right after a `git pull`.
if [ -z "${SKIP_PULL:-}" ]; then
  echo "→ Pulling the latest code"
  git pull --ff-only
fi

# --include=dev: the build tools (Tailwind, TypeScript) are devDependencies, and cPanel's Node.js
# environment sets NODE_ENV=production, which would leave them out.
echo "→ Installing packages"
npm install --include=dev --no-audit --no-fund

# Webpack, not Turbopack: the server's Linux is too old for Turbopack's native build tools
# (GLIBC_2.29 not found), and Next.js then only offers Webpack. One build process at a time: the
# hosting caps how many processes an account may start (spawn EAGAIN), see next.config.ts.
echo "→ Building"
# Fresh Contentful data every build: a fetch cache left by the previous build can hand the build
# an old list, so new case studies or posts aren't prerendered (20 Nov 2026).
rm -rf .next/cache/fetch-cache
# LOW_MEMORY_BUILD=1: the build settings for this server's memory cap (next.config.ts).
LOW_MEMORY_BUILD=1 NEXT_BUILD_CPUS=1 npx next build --webpack

echo "→ Completing the server folder (static files and public/)"
cp -r .next/static .next/standalone/.next/
cp -r public .next/standalone/

echo "→ Switching the live site to the new build"
# Copied beside live/ first, then swapped in, so live/ is never half-written.
rm -rf live-next live-old
cp -a .next/standalone live-next
# Saved data (the admin dashboard's admins, form links, and leads; the contact forms' backup log)
# lives in the application root's data/, not in live/, which each deploy replaces: live/data is a
# link to it. An existing live/data folder (from before this link) is moved there once.
mkdir -p data
if [ -d live/data ] && [ ! -L live/data ]; then cp -an live/data/. data/; fi
rm -rf live-next/data
ln -s "$root/data" live-next/data
if [ -d live ]; then mv live live-old; fi
mv live-next live
rm -rf live-old

echo "→ Restarting the app"
mkdir -p tmp
touch tmp/restart.txt

echo "Done. If the site still shows the old version, click Restart in cPanel → Setup Node.js App."
