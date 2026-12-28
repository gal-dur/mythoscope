"""MythoScope on Google Cloud: its files on Firebase Hosting, and its address.

The project is a child of the organisation's (`org:children` in gal-dur/org), which says what its deploys may do. Every
push to main applies this stack, there and nowhere else. It has no billing: Hosting is free within Google's amounts.
"""

import pulumi
import pulumi_gcp as gcp

from commit import commit
from release import released

DOMAIN = "mythoscope.ch"

project = gcp.config.project
version = commit()

site = released("site", "release:site", project, version, after=[])
# The deploy fails when what is live is not what was deployed.
released("live-check", "release:check", project, version, after=[site])

address = gcp.firebase.HostingCustomDomain(
    "address",
    project=project,
    site_id=project,
    custom_domain=DOMAIN,
    # Until the domain's own records point here, a deploy goes on without waiting for them.
    wait_dns_verification=False,
    opts=pulumi.ResourceOptions(depends_on=[site]),
)

pulumi.export("url", f"https://{project}.web.app")
# What the domain's records have to be, as Google wants them.
pulumi.export("dns", address.required_dns_updates)
