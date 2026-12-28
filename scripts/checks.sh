#!/usr/bin/env bash
# Every check a pull request gets: the stack's tests, and what `task check` runs, with Docker instead of podman. Leaves
# the built site in dist/, which .github/workflows/pages.yml publishes. Any machine with Docker can run it.
set -euo pipefail
cd "$(dirname "$0")/.."

scripts/check-loopback.sh

docker run --rm --interactive --volume "$PWD:/work" --workdir /work/infra \
    ghcr.io/astral-sh/uv:0.11.32-python3.13-trixie bash -s <<'INSIDE'
set -euo pipefail
# The checkout is another user's where this is not run as root.
git config --global --add safe.directory /work
uv sync --locked
uv run ruff format --check .
uv run ruff check .
uv run pytest < /dev/null
# Left by root in a checkout that is not root's, and nothing of the site.
rm -rf .venv .pytest_cache .ruff_cache __pycache__ tests/__pycache__
INSIDE

docker build --tag mythoscope --file Containerfile .
docker run --rm --init --user "$(id -u):$(id -g)" --env HOME=/tmp --volume "$PWD:/work" --workdir /work mythoscope \
    npm run check
