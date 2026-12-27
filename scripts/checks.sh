#!/usr/bin/env bash
# Every check a pull request gets: what `task check` runs, with Docker instead of podman. Leaves the built site in dist/,
# which .github/workflows/pages.yml publishes. Any machine with Docker can run it.
set -euo pipefail
cd "$(dirname "$0")/.."

scripts/check-loopback.sh
docker build --tag mythoscope --file Containerfile .
docker run --rm --init --user "$(id -u):$(id -g)" --env HOME=/tmp --volume "$PWD:/work" --workdir /work mythoscope \
    npm run check
