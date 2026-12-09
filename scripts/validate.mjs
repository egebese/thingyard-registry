// Validates the registry against its JSON Schemas: the index, every collection it lists with its
// assets manifest, and every contribution. Prints `path: message` lines and exits 1 on any problem.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { Ajv2020 } from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";

const root = join(import.meta.dirname, "..");
const ajv = new Ajv2020({ allErrors: true, strict: true });
(addFormatsModule.default ?? addFormatsModule)(ajv);
const schemaDir = join(root, "schemas");
for (const file of readdirSync(schemaDir)) {
  if (file.endsWith(".schema.json")) ajv.addSchema(JSON.parse(readFileSync(join(schemaDir, file), "utf8")));
}

const problems = [];
const relative = (path) => path.slice(root.length + 1);

function check(schema, path) {
  let data;
  try {
    data = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    problems.push(`${relative(path)}: ${error instanceof Error ? error.message : String(error)}`);
    return undefined;
  }
  const validateFn = ajv.getSchema(schema);
  if (!validateFn(data)) {
    for (const error of validateFn.errors ?? []) problems.push(`${relative(path)}${error.instancePath || "/"}: ${error.message ?? "invalid"}`);
    return undefined;
  }
  return data;
}

const indexPath = join(root, "collections", "index.json");
const index = check("registry-index.schema.json", indexPath);
for (const entry of index?.collections ?? []) {
  const collectionPath = join(root, "collections", entry.path);
  if (!existsSync(collectionPath)) {
    problems.push(`${relative(collectionPath)}: missing`);
    continue;
  }
  const collection = check("collection.schema.json", collectionPath);
  if (!collection) continue;
  const manifestPath = join(dirname(collectionPath), collection.assets_manifest);
  if (!existsSync(manifestPath)) problems.push(`${relative(manifestPath)}: missing`);
  else check("assets-manifest.schema.json", manifestPath);
}

const contributionDir = join(root, "contributions");
for (const file of existsSync(contributionDir) ? readdirSync(contributionDir) : []) {
  if (file.endsWith(".json")) check("contribution.schema.json", join(contributionDir, file));
}

if (problems.length) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
console.log(`Registry valid: ${index.collections.length} collection(s).`);
