// The auto-merge workflow merges everything this script does not call
// "major" or "unparsed", so a missed major lands on main unreviewed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = resolve(dirname(fileURLToPath(import.meta.url)), "dependabot-update-type.mjs");
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });

const cases = [
  // Docker tags with a suffix
  ["chore(deps): bump node from 20-alpine to 26-alpine in /examples/example-services", "major"],
  ["chore(deps): bump node from 26-alpine to 28-alpine in /mcp-server in the server-base-image group", "major"],
  ["chore(deps): bump playwright from v1.65.1-jammy to v2.0.0-jammy in /mcp-server/playwright", "major"],
  ["chore(deps): bump playwright from v1.64.1-jammy to v1.65.0-jammy in /mcp-server/playwright", "minor"],
  ["chore(deps): bump playwright from v1.65.1-jammy to v1.65.2-jammy in /mcp-server/playwright", "patch"],
  ["chore(deps): bump busybox from 1.36 to 1.38 in /connectors", "minor"],
  // Digest refreshes; all-digit hashes must not pass for versions
  ["chore(deps): bump node from `86e5f87` to `5f34ae8` in /examples/agent", "digest"],
  ["chore(deps): bump node from `1234567` to `7654321` in /examples/agent", "digest"],
  ["chore(deps): bump aquasecurity/trivy-action from bfa4b33a029b9aa80ddb784b45574c30e072c59e to 476e4fdcdc675b65ce75e8c3440b48d7a494f0e5 in the actions group", "digest"],
  // npm and actions
  ["chore(deps): bump js-yaml from 4.3.2 to 5.6.1 in /mcp-server", "major"],
  ["chore(deps): bump actions/checkout from 6 to 7", "major"],
  ["chore(deps): bump helm/chart-releaser-action from 1.7.0 to 1.8.0 in the actions group", "minor"],
  ["chore(deps): bump ws from 8.23.0 to 8.23.1 in /mcp-server in the production-deps group", "patch"],
  // Not a version: leave it to a human
  ["chore(deps): bump node from lts-alpine to 28-alpine in /mcp-server", "unparsed"],
  // No versions in the title: multi-update and multi-ecosystem groups
  ["chore(deps): bump the actions group with 6 updates", "unknown"],
  ['Bump the "playwright" group with 2 updates across multiple ecosystems', "unknown"],
  ['Bump the "playwright" group with 1 update across multiple ecosystems', "unknown"],
];

for (const [title, expected] of cases) {
  test(`${expected}: ${title}`, () => {
    const r = run(title);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), expected);
  });
}

test("missing title exits non-zero so the workflow skips the PR", () => {
  assert.notEqual(run().status, 0);
});
