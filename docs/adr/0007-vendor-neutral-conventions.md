# Written conventions ship as `AGENTS.md`, for any agent

Linters enforce what they can. The rest, such as test-first work, mocking rules and module structure, is written down once here as `AGENTS.md` sections: general, Node app, React app and React library. A project gets them through `AGENTS.md`, which Claude Code, Codex, Cursor and others all read, so the standard doesn't depend on one vendor. Today these rules sit in `~/.claude/rules`, which only Claude Code reads.

Each project keeps its own CI. A shared workflow would cost more to maintain than the few lines it saves.
