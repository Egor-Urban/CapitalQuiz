#!/usr/bin/env bash
# ./start.sh

cd -- "$(dirname -- "$0")" || exit 1

npm start

exec bash
