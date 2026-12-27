#!/usr/bin/env bash
# Every check a pull request gets: what `task check` runs, with Docker instead of podman. Leaves the built site in dist/.
# Cloud Build runs it (gal-dur/org, infra/checks.py), and so does the publishing of the site; any machine with Docker can.
set -euo pipefail
cd "$(dirname "$0")/.."

scripts/check-loopback.sh
docker build --tag mythoscope --file Containerfile .
docker run --rm --init --user "$(id -u):$(id -g)" --env HOME=/tmp --volume "$PWD:/work" --workdir /work mythoscope \
    npm run check
