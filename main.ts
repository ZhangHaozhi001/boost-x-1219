import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir: string = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw: string = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed: unknown = JSON.parse(raw);

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error("POSTS.json must hold an object with a posts list");
}

const posts: unknown = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length > 4) {
  throw new Error("posts must be a list of at most four addresses");
}

const addresses: string[] = [];
for (const entry of posts) {
  if (typeof entry !== "string" || entry.length === 0) {
    throw new Error("every post address must be a non-empty string");
  }
  if (!/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(entry)) {
    throw new Error(`post address is not an X status URL: ${entry}`);
  }
  if (addresses.includes(entry)) {
    throw new Error(`duplicate post address: ${entry}`);
  }
  addresses.push(entry);
}

mkdirSync(outputDir, { recursive: true });
const body: string = JSON.stringify({ posts: addresses }, null, 2) + "\n";
writeFileSync(join(outputDir, "POSTS.json"), body, "utf8");
console.log(`wrote ${addresses.length} post address(es) to ${join(outputDir, "POSTS.json")}`);
