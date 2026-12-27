// Node 22, standard library only, no network.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = join(botDir, "POSTS.json");
const data = JSON.parse(readFileSync(src, "utf8"));
const posts: unknown = Array.isArray(data) ? data : data.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) { throw new Error("POSTS.json must list 1-4 post URLs"); }
for (const p of posts) { if (typeof p !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(p)) { throw new Error(`Invalid post URL: ${String(p)}`); } }
if (new Set(posts as string[]).size !== posts.length) { throw new Error("POSTS.json lists a post twice"); }
mkdirSync(outDir, { recursive: true });
copyFileSync(src, join(outDir, "POSTS.json"));
console.log(`Wrote ${posts.length} post(s) to ${join(outDir, "POSTS.json")}`);
