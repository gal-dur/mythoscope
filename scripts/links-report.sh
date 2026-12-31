#!/usr/bin/env bash
# Opens every cited source and writes what is dead or has moved into links-report.md. The links job runs it
# (.github/workflows/links.yml), and reads from its output `bad` whether there was any (1) or none (0).
set -euo pipefail
cd "$(dirname "$0")/.."

bad=0
docker run --rm --init --user "$(id -u):$(id -g)" -e HOME=/tmp \
    -v "$PWD:/work" -w /work mythoscope \
    node scripts/check-links.ts --report=links-report.md || bad=1
cat links-report.md >> "$GITHUB_STEP_SUMMARY"
echo "bad=$bad" >> "$GITHUB_OUTPUT"
