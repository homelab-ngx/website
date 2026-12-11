// Run after `astro build`. Fails the build when:
// - a file other things depend on is missing from dist/ or differs from
//   public/: the Go vanity import pages and the published JSON Schemas;
// - a page the site links to from outside is missing;
// - the stack example in the docs does not match the stack manifest schema.
import { readFileSync, existsSync } from "node:fs";
import Ajv from "ajv";

const kept = [
  "core/index.html",
  "core/backup-runner/index.html",
  "schema/stack-1.json",
  "schema/marketplace-1.json",
  "schema/marketplace-2.json",
];
const pages = ["index.html", "docs/index.html", "docs/storage/index.html", "docs/backups/index.html"];

let failed = false;
const fail = (msg) => {
  console.error(`check-dist: ${msg}`);
  failed = true;
};

for (const f of kept) {
  if (!existsSync(`dist/${f}`)) fail(`dist/${f} is missing`);
  else if (!readFileSync(`dist/${f}`).equals(readFileSync(`public/${f}`))) fail(`dist/${f} differs from public/${f}`);
}
for (const f of pages) if (!existsSync(`dist/${f}`)) fail(`dist/${f} is missing`);

if (!readFileSync("dist/core/index.html", "utf8").includes('name="go-import"')) fail("dist/core/index.html lost its go-import meta");

const schema = JSON.parse(readFileSync("public/schema/stack-1.json", "utf8"));
const validate = new Ajv({ strict: false, allErrors: true }).compile(schema);
const manifest = JSON.parse(readFileSync("examples/minimal-stack/homelab-stack.json", "utf8"));
if (!validate(manifest)) fail(`examples/minimal-stack/homelab-stack.json: ${JSON.stringify(validate.errors)}`);

if (failed) process.exit(1);
console.log(`check-dist: ${kept.length} kept files, ${pages.length} pages and the stack example are fine`);
