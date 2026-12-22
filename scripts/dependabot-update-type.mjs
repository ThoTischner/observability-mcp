#!/usr/bin/env node
// Classify a Dependabot PR title for dependabot-automerge.yml.
//
//   node scripts/dependabot-update-type.mjs "<PR title>"
//
// Prints one of:
//   major | minor | patch   version change, Docker tags included
//                           ("26-alpine", "v1.65.1-jammy")
//   digest                  same tag, new digest or commit (short hash in
//                           backticks, or a full commit SHA)
//   unparsed                "from X to Y" that is not a version: needs a human
//   unknown                 no versions in the title: multi-update groups, and
//                           the multi-ecosystem playwright group at any size

const title = process.argv[2];
if (!title) {
  console.error("usage: dependabot-update-type.mjs <PR title>");
  process.exit(2);
}

function classify(title) {
  const m = title.match(/ from (\S+) to (\S+)/);
  if (!m) return "unknown";
  const [, from, to] = m;

  const digest = /^(`[0-9a-f]{7,64}`|[0-9a-f]{40})$/;
  if (digest.test(from) && digest.test(to)) return "digest";

  const version = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?(?=$|[-+.])/;
  const a = from.match(version);
  const b = to.match(version);
  if (!a || !b) return "unparsed";
  if (a[1] !== b[1]) return "major";
  if (a[2] !== b[2]) return "minor";
  return "patch";
}

console.log(classify(title));
