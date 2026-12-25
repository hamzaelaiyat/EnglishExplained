import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const files = ["vocab.json", "grammar.json", "practice.json", "writing.json", "literature.json"];

let ok = true;

for (const file of files) {
  const fullPath = path.join(dataDir, file);
  if (!fs.existsSync(fullPath)) {
    console.error(`Missing: ${file}`);
    ok = false;
    continue;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    if (!Array.isArray(parsed)) {
      console.error(`${file} must be a JSON array`);
      ok = false;
      continue;
    }
    console.log(`✓ ${file}: ${parsed.length} items`);
  } catch (err) {
    console.error(`Invalid JSON in ${file}:`, err.message);
    ok = false;
  }
}

if (!ok) process.exit(1);
console.log("All curriculum JSON files are valid.");
