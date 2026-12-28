#!/usr/bin/env bash
# Runs a command in the repository's own image, as the account that deploys: Cloud Build's own network tells its
# short-lived token to whatever runs there, so no key is stored anywhere.
#
#   infra/in-image.sh <command>...
#
# Set by infra/release.py: VERSION, the commit; FIREBASE_PROJECT, where it goes.
set -euo pipefail
cd "$(dirname "$0")/.."

docker build --quiet --tag mythoscope --file Containerfile .
# Google counts requests to the project of the account, which is not this one, unless told otherwise.
docker run --rm --init --network cloudbuild --env HOME=/tmp --volume "$PWD:/work" --workdir /work \
    --env VERSION --env FIREBASE_PROJECT --env GOOGLE_CLOUD_QUOTA_PROJECT="$FIREBASE_PROJECT" \
    mythoscope "$@"
