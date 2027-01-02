// Puts links-report.md into the run's summary and into the issue about bad links, or closes that
// issue when every link is fine. The links job runs it (.github/workflows/links.yml).
//
//   node scripts/links-issue.ts <failure when a link is bad, success when none is>
//
// Takes from its environment: GH_TOKEN and GITHUB_STEP_SUMMARY.
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { change } from "./issue.ts";

const title = "Dead or moved source links";
const report = "links-report.md";

const gh = (...args: readonly string[]): string =>
  execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });

const openIssue = (): number | undefined => {
  const search = `in:title "${title}"`;
  const number = gh(
    "issue",
    "list",
    "--state=open",
    `--search=${search}`,
    "--json=number",
    "--limit=1",
    "--jq=.[].number",
  );
  return number.trim() === "" ? undefined : Number(number);
};

const outcome = process.argv[2];
const summary = process.env.GITHUB_STEP_SUMMARY;
if ((outcome !== "failure" && outcome !== "success") || summary === undefined) {
  throw new Error("needs failure or success, and GITHUB_STEP_SUMMARY");
}

appendFileSync(summary, readFileSync(report));
const next = change(outcome === "failure", openIssue());
switch (next.kind) {
  case "open":
    gh("issue", "create", `--title=${title}`, `--body-file=${report}`);
    break;
  case "update":
    gh("issue", "edit", `${next.number}`, `--body-file=${report}`);
    break;
  case "close":
    gh("issue", "close", `${next.number}`, "--comment=Every cited link answers again.");
    break;
  case "nothing":
    break;
}
