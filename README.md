# Thingyard registry

![Thingyard](https://files.thingyard.com/brand/readme-banner.webp)

The open data behind [thingyard.com](https://thingyard.com): collections of 3D assets, the
contributions proposed for them, and the JSON Schemas that define both. Everything here is
plain JSON. Model files are not stored in this repository; each manifest references them by
URL, size and SHA-256.

## Layout

|Path|Contents|
|---|---|
|`collections/index.json`|Entry point: every published collection with its manifest path|
|`collections/<id>/collection.json`|One collection: name, art direction, license, evaluation|
|`collections/<id>/assets.json`|Every asset of that collection, with file URLs and checksums|
|`library.json`|The library snapshot thingyard.com shows: collections, objects and scenes with their media URLs. An object may also carry `media.preview`, a light GLB (at most 20,000 triangles, under about 1 MB) shown while the model loads, with `geometry.previewTriangles` and `geometry.previewSizeBytes`|
|`contributions/<id>.json`|Generations proposed for the registry, awaiting import (see [contributions/README.md](contributions/README.md))|
|`schemas/*.schema.json`|JSON Schemas (draft 2020-12) for every document above|
|`scripts/validate.mjs`|Validates the index, collections and contributions against the schemas|

## Pulling a collection

The files are served raw by GitHub, so `curl` and `jq` are enough:

```bash
BASE=https://raw.githubusercontent.com/egebese/thingyard-registry/main/collections
curl -s $BASE/index.json | jq -r '.collections[].id'          # what is published
ID=<collection-id>
curl -s $BASE/$ID/assets.json -o assets.json
jq -r '.assets[] | "\(.files.original.url) \(.files.original.sha256) \(.id).glb"' assets.json |
  while read -r url sha name; do
    curl -sL "$url" -o "$name"
    echo "$sha  $name" | shasum -a 256 -c -
  done
```

The `o3d pull <collection-id>` command in the Thingyard tooling does the same, and also
skips files already present.

## Licenses

The schemas and tooling in this repository are licensed under Apache-2.0. Each asset's own
license is recorded in its manifest (`license` in `collection.json` and in each entry of
`assets.json`); check it before reusing a model. Library entries in `library.json` whose
`license.identifier` is `null` have no declared license.

## Validating

```bash
npm ci
npm run validate
```

CI runs the same check on every push and pull request.
