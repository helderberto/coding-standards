# tsdown builds the libraries

A React library publishes ESM and CommonJS with type declarations, keeps React external, and adds a `'use client'` banner. `@helderberto/tsdown-config` holds that once for every library.

tsup, which use-clipboard-api uses today, is no longer actively maintained and points to tsdown as its successor. tsdown keeps nearly the same options, and it builds on Rolldown, the bundler Vite is moving to.

Considered: Vite library mode, which use-is-mounted-ref uses today. It needs a separate `tsc` step for declarations, and its UMD build is dropped.
