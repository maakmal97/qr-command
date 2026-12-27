/* icons.mjs - the app's own icon files, asked of Ambient, never drawn here.
 *
 *   AMBIENT_DS=<a checkout of ambient-ds> node tools/icons.mjs     the six icons below; ../ambient-ds where it is not set
 *
 * Writes favicon-tab (64), favicon-32, apple-touch-icon (180), icon-192, icon-512 and icon-maskable-512 into public/.
 * Run by hand when Ambient's recipe changes, like vectorise.mjs; the build does not touch them. The recipe is Ambient's
 * `scripts/app-icons.mjs`, one for every app (since 27 Dec 2026; his pick "Glass" of 17 Dec 2026): here the eye of a QR
 * code, the one shape that says "code" at sixteen pixels, in white on a disc of glass over Lagoon's mesh. The mark stands
 * inside the circle Android keeps under any mask, so the maskable icon is the same drawing. The tab's (his word of
 * 24 Oct 2026: no black ground) is the mark larger with no disc, on a tile whose corners are round and clear.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DS = path.resolve(process.env.AMBIENT_DS || path.join(REPO, "..", "ambient-ds"));
execFileSync("node", [path.join(DS, "scripts", "app-icons.mjs"), "--png", "qr", path.join(REPO, "public"),
  "favicon-tab=64t", "favicon-32=32t", "apple-touch-icon=180", "icon-192=192", "icon-512=512", "icon-maskable-512=512"], { stdio: "inherit" });
