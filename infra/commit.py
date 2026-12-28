"""Which commit is deployed."""

import subprocess
from pathlib import Path


def commit() -> str:
    """The same each time that a commit is looked at: a deploy that waits for the owner lists its changes again once
    approved, and goes on only if the list is the approved one."""
    asked = ["git", "rev-parse", "HEAD"]
    return subprocess.run(asked, cwd=Path(__file__).parent, check=True, capture_output=True, text=True).stdout.strip()
