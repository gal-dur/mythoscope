import { expect, test } from "vitest";
import { change } from "./issue.ts";

test("a bad link opens one issue, and the next week's report goes into the same one", () => {
  expect(change(true, undefined)).toEqual({ kind: "open" });
  expect(change(true, 7)).toEqual({ kind: "update", number: 7 });
});

test("the issue is closed once every link answers, and none is opened for that", () => {
  expect(change(false, 7)).toEqual({ kind: "close", number: 7 });
  expect(change(false, undefined)).toEqual({ kind: "nothing" });
});
