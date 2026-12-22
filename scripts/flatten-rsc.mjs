import { readdir, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";

const outDir = join(process.cwd(), "out");

// Next 16 writes route-segment payloads as nested folders (work/__next.work/__PAGE__.txt)
// while the client requests the dotted flat name (work/__next.work.__PAGE__.txt).
// Static hosts have no rewrite rules, so the files are renamed to match the requests.
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const abs = join(dir, entry.name);
    if (entry.name.startsWith("__next")) await flatten(abs);
    else await walk(abs);
  }
}

async function flatten(payloadDir) {
  const parent = dirname(payloadDir);
  const prefix = payloadDir.slice(parent.length + 1);
  const stack = [[payloadDir, prefix]];

  while (stack.length) {
    const [current, name] = stack.pop();
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const abs = join(current, entry.name);
      if (entry.isDirectory()) stack.push([abs, `${name}.${entry.name}`]);
      else await rename(abs, join(parent, `${name}.${entry.name}`));
    }
  }

  await rm(payloadDir, { recursive: true, force: true });
}

await walk(outDir);
console.log(`RSC payloads flattened in ${outDir}`);
