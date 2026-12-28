// Brings dist/ to visitors once it was tested.
//   VERSION=… FIREBASE_PROJECT=… node scripts/release.ts
import { setTimeout as wait } from "node:timers/promises";
import { firebaseHosting, publish } from "./hosting.ts";

const { VERSION, FIREBASE_PROJECT } = process.env;
if (!VERSION || !FIREBASE_PROJECT) throw new Error("VERSION and FIREBASE_PROJECT have to be set");

const found = async (address: string): Promise<string> => {
  const [page, version] = await Promise.all([
    fetch(address),
    fetch(`${address}/version.txt`, { cache: "no-store" }),
  ]);
  if (!page.ok) return `a page that answers ${page.status}`;
  return version.ok ? (await version.text()).trim() : `no version (${version.status})`;
};

// Google does not say when a version has reached all its places, so this reads until it has.
const test = async (address: string, tries = 10): Promise<void> => {
  const version = await found(address);
  if (version === VERSION) {
    console.log(`${address}: ${VERSION}`);
    return;
  }
  if (tries === 1) throw new Error(`${address} has ${version}, not ${VERSION}`);
  await wait(5000);
  return test(address, tries - 1);
};

await publish(firebaseHosting(FIREBASE_PROJECT), FIREBASE_PROJECT, test);
