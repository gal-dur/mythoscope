#!/usr/bin/env bash
# Puts links-report.md into the issue about bad links, or closes that issue when every link is fine. The links job runs
# it (.github/workflows/links.yml).
#
#   scripts/links-issue.sh <1 when a link is bad, 0 when none is>
#
# Takes from its environment: TITLE (the issue's title) and GH_TOKEN.
set -euo pipefail
cd "$(dirname "$0")/.."

bad="$1"
number=$(gh issue list --state open --search "in:title \"$TITLE\"" --json number --jq '.[0].number // empty')
if [ "$bad" = 1 ]; then
    if [ -n "$number" ]; then
        gh issue edit "$number" --body-file links-report.md
    else
        gh issue create --title "$TITLE" --body-file links-report.md
    fi
elif [ -n "$number" ]; then
    gh issue close "$number" --comment "Every cited link answers again."
fi
