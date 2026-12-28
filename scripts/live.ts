// Whether what is live is what was just deployed. The last step of a deploy.
//   VERSION=… FIREBASE_PROJECT=… node scripts/live.ts
const { VERSION, FIREBASE_PROJECT } = process.env;
if (!VERSION || !FIREBASE_PROJECT) throw new Error("VERSION and FIREBASE_PROJECT have to be set");

const site = `https://${FIREBASE_PROJECT}.web.app`;
const [page, version] = await Promise.all([
  fetch(site),
  fetch(`${site}/version.txt`, { cache: "no-store" }),
]);
const live = version.ok ? (await version.text()).trim() : `none (${version.status})`;
if (!page.ok || live !== VERSION) {
  throw new Error(`the page answers ${page.status} with version ${live}, not ${VERSION}`);
}
console.log(`live: ${VERSION}`);

export {}; // a module, so that it may wait at the top level
