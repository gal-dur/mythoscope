// Brings dist/ to visitors once it was tested.
//   VERSION=… FIREBASE_PROJECT=… node scripts/release.ts
import { firebaseHosting, publish } from "./hosting.ts";

const { VERSION, FIREBASE_PROJECT } = process.env;
if (!VERSION || !FIREBASE_PROJECT) throw new Error("VERSION and FIREBASE_PROJECT have to be set");

// The version is asked for at an address nobody asked before, so no cache on the way has an older answer.
const found = async (address: string): Promise<string> => {
  const [page, version] = await Promise.all([
    fetch(address),
    fetch(`${address}/version.txt?of=${VERSION}`),
  ]);
  if (!page.ok) return `a page that answers ${page.status}`;
  return version.ok ? (await version.text()).trim() : `no version (${version.status})`;
};

const test = async (address: string): Promise<void> => {
  const version = await found(address);
  if (version !== VERSION) throw new Error(`${address} has ${version}, not ${VERSION}`);
  console.log(`${address}: ${VERSION}`);
};

await publish(firebaseHosting(FIREBASE_PROJECT), FIREBASE_PROJECT, test);
