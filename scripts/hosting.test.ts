import { expect, test } from "vitest";
import { channelIn, deployedVersion, publish } from "./hosting.ts";

/** Publishes version "new" at a Hosting whose addresses show and answer what is given. */
const publishing = (shown = { next: "new", live: "new" }, answers = { next: 200, live: 200 }) => {
  const done: string[] = [];
  const hosting = {
    preview: () => {
      done.push("preview");
      return "new";
    },
    flip: () => {
      done.push("flip");
    },
    serves: (channel: string) => ({ url: channel, version: shown[channel as keyof typeof shown] }),
  };
  const open = async (url: string) => {
    done.push(`open ${url}`);
    return answers[url as keyof typeof answers];
  };
  return { done, published: publish(hosting, open) };
};

test("visitors get a new version only after it was tested at an address of its own", async () => {
  const { done, published } = publishing();
  await published;
  expect(done).toEqual(["preview", "open next", "flip", "open live"]);
});

test("visitors keep the version they have when the new one does not open", async () => {
  const { done, published } = publishing(undefined, { next: 404, live: 200 });
  await expect(published).rejects.toThrow("next answers 404");
  expect(done).not.toContain("flip");
});

test("visitors keep the version they have when Hosting shows another one for the test", async () => {
  const { done, published } = publishing({ next: "old", live: "old" });
  await expect(published).rejects.toThrow("next shows version old, not new");
  expect(done).not.toContain("flip");
});

test("a deploy fails when visitors still get the older version, or none that opens", async () => {
  await expect(publishing({ next: "new", live: "old" }).published).rejects.toThrow(
    "live shows version old, not new",
  );
  await expect(publishing(undefined, { next: 200, live: 500 }).published).rejects.toThrow(
    "live answers 500",
  );
});

test("the version is the one that Hosting made of the deploy", () => {
  const answer = {
    status: "success",
    result: { tree: { site: "tree", url: "https://tree--next-ab12.web.app", version: "v2" } },
  };
  expect(deployedVersion(JSON.stringify(answer))).toBe("v2");
});

test("what an address shows is read from Hosting's list of channels", () => {
  const channel = (id: string, url: string, version?: string) => ({
    name: `projects/tree/sites/tree/channels/${id}`,
    url,
    ...(version && {
      release: { version: { name: `projects/tree/sites/tree/versions/${version}` } },
    }),
  });
  const answer = JSON.stringify({
    status: "success",
    result: {
      channels: [
        channel("next", "https://tree--next-ab12.web.app", "v2"),
        channel("live", "https://tree.web.app"),
      ],
    },
  });
  expect(channelIn(answer, "next")).toEqual({
    url: "https://tree--next-ab12.web.app",
    version: "v2",
  });
  expect(channelIn(answer, "live").version).toBe("none");
  expect(() => channelIn(answer, "other")).toThrow("no channel other");
});
