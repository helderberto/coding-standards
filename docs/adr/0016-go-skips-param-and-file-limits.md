# Go code has no limits on parameter count or file length

The TypeScript presets allow two parameters and 200 lines a file. Go projects don't enforce either, because the Go community has no such convention and the code should read like everyone else's. A `context.Context` first parameter would also leave room for only one more. Go already requires braces.

Options structs still replace long parameter lists, as Go Code Review Comments advises, but that is written in `agents/go.md`, not enforced.

Considered: revive's `argument-limit` at 3 and `file-length-limit` at 200, which would carry the TypeScript rules over at the cost of idiomatic code.
