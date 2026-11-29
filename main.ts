// Boost-X Daily: validate POSTS.json, then copy it to /output/POSTS.json.
// Node 22, standard library only, no network.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const src = new URL("./POSTS.json", import.meta.url);
const raw = readFileSync(src, "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts)) {
  throw new Error("posts must be an array");
}
for (const p of posts) {
  if (
    typeof p !== "string" ||
    !/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/.test(p)
  ) {
    throw new Error(`bad post URL: ${String(p)}`);
  }
}
// One post per pool post: a repeated address would hand in the same
// entry twice, so duplicates are rejected.
if (posts.length === 0) {
  throw new Error("posts must not be empty");
}
if (new Set(posts).size !== posts.length) {
  throw new Error("posts must not repeat an address");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/POSTS.json", raw);
console.log(`copied ${posts.length} posts to /output/POSTS.json`);
