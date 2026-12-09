# A Go module ships the config files, and `go tool standards sync` writes them

golangci-lint can't extend a shared config, so a Go project can't reference one the way an npm project does. The `go/` module embeds the config files. A project pins it with `go get -tool` and runs `go tool standards sync`, which writes `.golangci.yml` and `lefthook.yml` over what is there. A `go/vX.Y.Z` git tag versions the module, pushed by hand because the release tool only publishes to npm.

A project can't override a rule. A change goes upstream, so every project keeps the same config.

Considered: copying the files by hand, which drifts unnoticed, and lefthook `remotes`, which covers only the hooks.
