import { expect, test } from "vitest";
import { previewAddress, publish } from "./hosting.ts";

const recorded = (broken: string) => {
  const done: string[] = [];
  const hosting = {
    preview: () => {
      done.push("preview");
      return "https://next";
    },
    flip: () => {
      done.push("flip");
    },
  };
  const look = async (address: string) => {
    done.push(address);
    if (address === broken) throw new Error("broken");
  };
  return { done, release: publish(hosting, "tree", look) };
};

test("visitors get a new version only after it was tested at an address of its own", async () => {
  const { done, release } = recorded("");
  await release;
  expect(done).toEqual(["preview", "https://next", "flip", "https://tree.web.app"]);
});

test("visitors keep the version they have when the new one is broken", async () => {
  const { done, release } = recorded("https://next");
  await expect(release).rejects.toThrow("broken");
  expect(done).toEqual(["preview", "https://next"]);
});

test("the test looks at the address that Hosting gave the new version", () => {
  const answer = {
    status: "success",
    result: { tree: { site: "tree", url: "https://tree--next-ab12.web.app" } },
  };
  expect(previewAddress(JSON.stringify(answer))).toBe("https://tree--next-ab12.web.app");
});
