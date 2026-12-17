# Jerusalem, December 2026

The current reconstruction is a dated synthesis of available civilian sources. The dates of individual surveys, photographs and data releases matter. State them separately. Never imply a live feed. Product boundaries are editing cells. A landmark belongs to the cell containing its reference point. A building can cross a cell edge.

## Author contract

Use the accepted assignment on the atlas-claims branch before editing a geographic cell. Shared infrastructure issues own files and interfaces, with no claim to new geographic coverage. For both kinds of work, include the issue definition, a cited research brief about this place and time, implementation, attribution, tests and a proposed pull request body. Register corrections on the same branch for renewed review.

Each district module lives under src/jerusalem/districts and default-exports a District as described in src/jerusalem/types.ts. The lead owns registration, placement and integration. The mesh generator operates in metres around the landmark centre, with x east, y up and z south. Use only the existing mesh writer. Keep any simplifications in the brief. Fictional crowds and activities do not represent identified people. Preserve the Amboise pilot and maintain the existing stylized human-scale art.

## Shared systems

The engine is a standalone native Rust library with a browser WebAssembly build. WebGPU and WGSL remain direct. The renderer works with metre-scale, origin-relative coordinates and the simulation operates independently of display ticks. Browser glue is TypeScript. Each specialist owns a distinct file group to keep simultaneous changes reviewable.

A lead checks every pull request against its precise commit, including research, tests, visible behavior and licensing. Only geographic claims occupy the space-time ledger. Coordination of cross-cutting infrastructure happens in its own issues with distinct owners. A team using one GitHub login must identify the author and reviewer roles and must never represent a self-review as third-party approval.
