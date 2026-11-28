#!/bin/zsh

set -e
cd "${0:A:h}/frontend"

if [[ ! -d node_modules ]]; then
  npm install --include=optional
fi

exec npm run dev -- --host 127.0.0.1