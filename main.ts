// Boost entry validator for the make.fun X bounty.
//
// Purpose: keep the submitted post list honest and machine-checkable.
// The script reads POSTS.json, checks every entry against the bounty
// rules that can be verified offline, and copies the cleaned list to
// the output directory. It never touches the network: whether a post
// is still public is for the bounty scorer to confirm on X itself.
//
// Offline rules enforced here:
//   1. The file holds an object with a "posts" array of 1 to 4 items.
//   2. Every item is a canonical X status URL:
//      https://x.com/<handle>/status/<numeric id>
//   3. No URL appears twice (boosting the same post twice is wasted).
//   4. All posts come from one handle, so the entry is attributable
//      to a single entrant account.
//
// Any violation prints a readable reason to stderr and exits with
// code 1, so a bad list can never silently reach the output folder.
//
// Note on the play code: each boosted post carries the entrant's
// play code in its own text on X. The code deliberately does not
// belong in POSTS.json, which is only the list of post URLs.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

// The runner may point us at the entry folder and an output folder
// through environment variables; fall back to this file's directory
// so `node main.ts` also works when run by hand.
const entryDir = process.env.MAKEFUN_BOT_DIR
  ? path.resolve(process.env.MAKEFUN_BOT_DIR)
  : here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? path.resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : path.join(here, "out");

const inputPath = path.join(entryDir, "POSTS.json");
const outputPath = path.join(outputDir, "POSTS.json");

// X handles are 1-15 word characters; status ids are plain digits.
const STATUS_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;

// Collect every problem instead of stopping at the first one, so a
// single run tells the author everything that needs fixing.
const problems: string[] = [];

function loadPosts(): unknown[] | null {
  let raw: string;
  try {
    raw = fs.readFileSync(inputPath, "utf8");
  } catch (err) {
    problems.push(`cannot read ${inputPath}: ${(err as Error).message}`);
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    problems.push(`POSTS.json is not valid JSON: ${(err as Error).message}`);
    return null;
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    problems.push('POSTS.json must be an object like {"posts": [...]}');
    return null;
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    problems.push('"posts" must be an array of X status URLs');
    return null;
  }
  return posts;
}

function checkPosts(posts: unknown[]): Set<string> {
  if (posts.length < 1 || posts.length > 4) {
    problems.push(`expected 1 to 4 posts, found ${posts.length}`);
  }

  const seen = new Set<string>();
  const seenIds = new Set<string>();
  const handles = new Set<string>();

  posts.forEach((post, index) => {
    const label = `posts[${index}]`;
    if (typeof post !== "string") {
      problems.push(`${label} is not a string`);
      return;
    }
    // No silent trimming: a padded URL is a copy-paste mistake, and
    // the scorer compares URLs literally, so flag it instead.
    if (post !== post.trim()) {
      problems.push(`${label} has leading or trailing whitespace: ${post}`);
      return;
    }
    const match = STATUS_URL.exec(post);
    if (!match) {
      problems.push(
        `${label} is not a canonical status URL ` +
          `(want https://x.com/<handle>/status/<id>): ${post}`
      );
      return;
    }
    handles.add(match[1]);
    if (seen.has(post)) {
      problems.push(`${label} duplicates an earlier entry: ${post}`);
    }
    // The same status id under a differently-cased handle is still
    // the same post, so check ids separately from full URLs.
    if (seenIds.has(match[2])) {
      problems.push(`${label} repeats status id ${match[2]}: ${post}`);
    }
    seen.add(post);
    seenIds.add(match[2]);
  });

  if (handles.size > 1) {
    problems.push(
      `all posts must share one handle, found: ${[...handles].join(", ")}`
    );
  }
  return handles;
}

function main(): void {
  const posts = loadPosts();
  const handles = posts === null ? new Set<string>() : checkPosts(posts);

  if (problems.length > 0) {
    for (const problem of problems) {
      console.error(`error: ${problem}`);
    }
    process.exit(1);
  }

  // Write a tidy copy: same URLs, stable formatting, trailing newline.
  fs.mkdirSync(outputDir, { recursive: true });
  const payload = JSON.stringify({ posts }, null, 2) + "\n";
  fs.writeFileSync(outputPath, payload, "utf8");

  const handle = [...handles][0];
  console.log(
    `validated ${(posts as unknown[]).length} post(s) from @${handle}; wrote ${outputPath}`
  );
}

main();
