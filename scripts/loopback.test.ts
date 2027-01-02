import { expect, test } from "vitest";
import { exposures } from "./loopback.ts";

test.each([
  "podman run -p 127.0.0.1:5174:5173 mythoscope",
  "vite --host mythoscope --port 5173",
  "vite --host 127.0.0.1",
  "server.listen(5173, '127.0.0.1')",
])("the site stays on this machine with: %s", (line) => {
  expect(exposures("Taskfile.yml", line)).toEqual([]);
});

test.each([
  "podman run -p 5174:5173 mythoscope",
  "podman run --publish=5174:5173 mythoscope",
  "podman run -p 127.0.0.1:5174:5173 -p 8080:80 mythoscope",
  "podman run --network host mythoscope",
  "vite --host 0.0.0.0",
  "vite --host",
  '"dev": "vite --host"',
  'server.listen(5173, "::")',
  "server.listen(5173)",
])("nobody else on the network can open the site, so this is refused: %s", (line) => {
  expect(exposures("Taskfile.yml", `a\n${line}`)).toEqual([
    { file: "Taskfile.yml", line: 2, text: line },
  ]);
});
