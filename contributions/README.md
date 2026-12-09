# Contributions

Each file here, `contributions/<id>.json`, proposes models someone generated for the registry: the exact recipe plus the fal outputs it produced, matching [`contribution.schema.json`](../schemas/contribution.schema.json). Files arrive from the Contribute section of [thingyard.com](https://thingyard.com) Studio, which opens GitHub's new-file page with the document filled in, or as a pull request written by hand. CI validates every file; a maintainer then imports it, reviews the models and, if they pass, promotes them into `collections/`.
