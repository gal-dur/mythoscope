// Fails if anything in the repository could bind or publish beyond this machine's loopback
// (loopback.ts). Runs before every image build: `task loopback`, a dependency of `image`.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { exposures } from "./loopback.ts";

/** What git does not keep, and the lists of what is banned. */
const skipped =
  /^(\.git|\.task|dist|node_modules)\/|^(package-lock\.json|links-report\.md|scripts\/loopback(\.test)?\.ts)$/;
const binary = /\.(png|jpe?g|webp|gif|pdf|woff2?|ttf)$/;

const found = readdirSync(".", { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .filter((path) => !skipped.test(path) && !binary.test(path))
  .flatMap((path) => exposures(path, readFileSync(path, "utf8")));

for (const { file, line, text } of found) console.error(`${file}:${line}:${text}`);
if (found.length > 0) {
  console.error(
    "LOOPBACK CHECK FAILED: bind 127.0.0.1 (or mythoscope in the container), publish -p 127.0.0.1:HOST:CONTAINER",
  );
  process.exitCode = 1;
}
