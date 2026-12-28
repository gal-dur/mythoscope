"""What a deploy does with the repository's own programs, in the repository's own image."""

from pathlib import Path

import pulumi
import pulumi_command as command

ROOT = Path(__file__).parent.parent
IN_IMAGE = "infra/in-image.sh"


def released(name: str, script: str, project: str, version: str, after: list[pulumi.Resource]) -> command.local.Command:
    """Runs `script` of package.json for each new `version`, once all of `after` is done."""
    run = f"{IN_IMAGE} npm run {script}"
    return command.local.Command(
        name,
        create=run,
        # So that a new commit is a change of it, and nothing is ever deleted and made again.
        update=run,
        dir=str(ROOT),
        environment={"VERSION": version, "FIREBASE_PROJECT": project},
        opts=pulumi.ResourceOptions(depends_on=after),
    )
