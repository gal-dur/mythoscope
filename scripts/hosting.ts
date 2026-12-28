import { execFileSync } from "node:child_process";

const NEXT = "next";
const LIVE = "live"; // Hosting's own name for what visitors get

export interface Channel {
  readonly url: string;
  readonly version: string;
}

export interface Hosting {
  readonly preview: () => string; // puts the site on an address of its own, and says which version it became
  readonly flip: () => void; // gives visitors the version that is there
  readonly serves: (channel: string) => Channel; // what Hosting says that an address shows
}

/** Fails unless Hosting says that `channel` shows `version`, and its page opens. */
const test = async (
  hosting: Hosting,
  channel: string,
  version: string,
  open: (url: string) => Promise<number>,
) => {
  const served = hosting.serves(channel);
  if (served.version !== version)
    throw new Error(`${served.url} shows version ${served.version}, not ${version}`);
  const status = await open(served.url);
  if (status !== 200) throw new Error(`${served.url} answers ${status}`);
  console.log(`${served.url}: version ${version}`);
};

/** Puts the built site on an address of its own, tests it there, and only then gives that very version to visitors. */
export const publish = async (hosting: Hosting, open: (url: string) => Promise<number>) => {
  const version = hosting.preview();
  await test(hosting, NEXT, version, open);
  hosting.flip();
  await test(hosting, LIVE, version, open);
};

/** The version in what `firebase hosting:channel:deploy --json` answers. */
export const deployedVersion = (answer: string): string => {
  const { result } = JSON.parse(answer) as { result: Record<string, { version: string }> };
  const [site] = Object.values(result);
  if (!site?.version) throw new Error("Hosting names no version for what was deployed");
  return site.version;
};

const last = (name: string) => name.slice(name.lastIndexOf("/") + 1);

/** The channel called `id` in what `firebase hosting:channel:list --json` answers. */
export const channelIn = (answer: string, id: string): Channel => {
  const { result } = JSON.parse(answer) as {
    result: { channels: { name: string; url: string; release?: { version?: { name: string } } }[] };
  };
  const channel = result.channels.find(({ name }) => last(name) === id);
  if (!channel) throw new Error(`Hosting has no channel ${id}`);
  return { url: channel.url, version: last(channel.release?.version?.name ?? "none") };
};

export const firebaseHosting = (project: string): Hosting => {
  const firebase = (...args: string[]) =>
    execFileSync("firebase", [...args, "--non-interactive", "--project", project], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "inherit"],
    });
  return {
    preview: () =>
      deployedVersion(
        firebase(
          "hosting:channel:deploy",
          NEXT,
          "--no-authorized-domains",
          "--expires",
          "1d",
          "--json",
        ),
      ),
    flip: () => {
      firebase("hosting:clone", `${project}:${project}:${NEXT}`, `${project}:${project}:${LIVE}`);
    },
    serves: (channel) => channelIn(firebase("hosting:channel:list", "--json"), channel),
  };
};
