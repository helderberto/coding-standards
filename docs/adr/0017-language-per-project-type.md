# TypeScript by default, Go for binaries

Each kind of project gets one language, picked for what ships and what a person can review. Agents write much of the code, so reading it well and having tools that catch mistakes matter more than writing speed.

| Project                                         | Language                    | Why                                                                                  |
| ----------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------ |
| Web apps, dashboards, server-rendered UI        | TypeScript + React          | Deepest experience, best ecosystem                                                   |
| APIs and backends                               | TypeScript (Node)           | One language end to end, types shared with the frontend                              |
| LLM apps, agents, MCP servers                   | TypeScript                  | First-class SDKs                                                                     |
| Internal scripts and repo tooling               | TypeScript (`node-app`)     | No context switch                                                                    |
| Mobile and desktop                              | React Native or Expo, Tauri | Reuses React                                                                         |
| CLIs and TUIs that ship to users                | Go                          | One static binary, instant startup, cross-compiles, goreleaser and Homebrew          |
| Crawlers, workers, long-running network daemons | Go                          | Goroutines and the standard library cover HTTP and concurrency with few dependencies |
| Small web services that ship as one binary      | Go (`net/http`)             | Same deploy story as the CLIs                                                        |

Considered: Python, whose strength is data analysis and ML, work these projects don't do; TypeScript everywhere, which ships CLIs as large binaries or as a Node dependency; and Rust for binaries, which costs more to write and review than Go for these projects.
