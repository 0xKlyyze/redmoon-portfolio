/**
 * Writes public/build-id.txt: the commit this build came from, so the
 * IndexNow workflow can tell when a push is live (it polls
 * https://redmoon.red/build-id.txt for its own GITHUB_SHA).
 *
 * Netlify sets COMMIT_REF on every build. Anywhere else the file says
 * `local`, which never matches a commit. Runs in `prebuild`; the file is
 * gitignored because it is a build output.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { BUILD_ID_FILE, buildIdFrom } from "./indexnow-plan";

const id = buildIdFrom(process.env.COMMIT_REF);
writeFileSync(path.join(process.cwd(), "public", BUILD_ID_FILE), `${id}\n`);
console.log(`public/${BUILD_ID_FILE}: ${id}`);
