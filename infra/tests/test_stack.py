"""The whole stack against a pretended Google Cloud."""

import runpy
from pathlib import Path

import pulumi

HERE = Path(__file__).parent.parent
made = {}


class Cloud(pulumi.runtime.Mocks):
    def new_resource(self, args):
        made[args.typ, args.name] = args.inputs
        return f"{args.name}-id", args.inputs

    def call(self, args):
        return {}


pulumi.runtime.set_mocks(Cloud(), project="mythoscope", stack="test")
pulumi.runtime.set_all_config({"gcp:project": "myths", "gcp:region": "r"})


@pulumi.runtime.test
def build():
    runpy.run_path(str(HERE / "__main__.py"))


build()  # Returns once everything is made.

COMMANDS = [inputs for (kind, _), inputs in made.items() if kind == "command:local:Command"]


def test_each_commit_brings_the_site_and_then_looks_at_what_is_live():
    assert [inputs["create"].split()[-1] for inputs in COMMANDS] == ["release:site", "release:check"]
    assert len({inputs["environment"]["VERSION"] for inputs in COMMANDS}) == 1


def test_a_new_commit_never_deletes_what_is_live():
    assert all(inputs["update"] == inputs["create"] for inputs in COMMANDS)
    assert not any("delete" in inputs or "triggers" in inputs for inputs in COMMANDS)
