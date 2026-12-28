// Brings dist/ to visitors once it was tested.
//   FIREBASE_PROJECT=… node scripts/release.ts
import { firebaseHosting, publish } from "./hosting.ts";

const { FIREBASE_PROJECT } = process.env;
if (!FIREBASE_PROJECT) throw new Error("FIREBASE_PROJECT has to be set");

await publish(firebaseHosting(FIREBASE_PROJECT), async (url) => (await fetch(url)).status);
