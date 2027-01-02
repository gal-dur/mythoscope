/** Nothing binds every interface, not even inside the container. A server binds 127.0.0.1, or, when
 * a published port must reach it, `mythoscope`: the Taskfile gives every container that hostname,
 * podman resolves it to the container's own address, and that address is reached only through a
 * 127.0.0.1:HOST:CONTAINER publication. Host networking is banned outright. */
const allowed = [/(-p|--publish)[ =]+127\.0\.0\.1:[^ ]+/g, /--host[ =]+(127\.0\.0\.1|mythoscope)/g];

const banned = [
  /0\.0\.0\.0/,
  /(["'])::\1|\[::\]/,
  /(-p|--publish)[ =]+[^ ]*[0-9}]+:[0-9]+/,
  /--(network|net)[ =]+host/,
  /--host([ =]|$|["'])/,
  /\.listen\( *[A-Za-z0-9_]+ *\)/,
];

const reachesOut = (line: string): boolean => {
  const rest = allowed.reduce((left, fine) => left.replaceAll(fine, ""), line);
  return banned.some((pattern) => pattern.test(rest));
};

export interface Found {
  readonly file: string;
  readonly line: number;
  readonly text: string;
}

/** The lines of a file that bind or publish beyond this machine's loopback. */
export const exposures = (file: string, content: string): readonly Found[] =>
  content
    .split("\n")
    .map((text, at) => ({ file, line: at + 1, text }))
    .filter(({ text }) => reachesOut(text));
