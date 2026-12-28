import { execFileSync } from "node:child_process";

const CHANNEL = "next";

export interface Hosting {
  readonly preview: () => string; // puts the site on an address of its own, and says which
  readonly flip: () => void; // gives visitors the version that is there
}

/** Puts the built site on an address of its own, tests it there, and only then gives that very version to visitors. */
export const publish = async (
  hosting: Hosting,
  project: string,
  test: (address: string) => Promise<void>,
) => {
  await test(hosting.preview());
  hosting.flip();
  await test(`https://${project}.web.app`);
};

/** The address in what `firebase hosting:channel:deploy --json` answers. */
export const previewAddress = (answer: string): string => {
  const { result } = JSON.parse(answer) as { result: Record<string, { url: string }> };
  const [site] = Object.values(result);
  if (!site) throw new Error("Hosting names no address for the preview");
  return site.url;
};

export const firebaseHosting = (project: string): Hosting => {
  const firebase = (...args: string[]) =>
    execFileSync("firebase", [...args, "--non-interactive", "--project", project], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "inherit"],
    });
  return {
    preview: () =>
      previewAddress(
        firebase(
          "hosting:channel:deploy",
          CHANNEL,
          "--no-authorized-domains",
          "--expires",
          "1d",
          "--json",
        ),
      ),
    flip: () => {
      firebase("hosting:clone", `${project}:${project}:${CHANNEL}`, `${project}:${project}:live`);
    },
  };
};
