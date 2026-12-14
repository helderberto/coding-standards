# CI setup

Every CI runs the same three steps on a push to `main`: `release cut`, push the release commit and tag, then `release publish`. Only the credentials differ.

| CI             | npm auth           | Provenance | Push the release commit with                |
| -------------- | ------------------ | ---------- | ------------------------------------------- |
| GitHub Actions | trusted publishing | yes        | the workflow's `GITHUB_TOKEN`               |
| GitLab CI/CD   | trusted publishing | yes        | a project access token                      |
| CircleCI       | trusted publishing | no         | a deploy key with write access              |
| Buildkite      | `NPM_TOKEN`        | no         | the agent's checkout key, with write access |

Trusted publishing swaps a short-lived OIDC token for the publish, so no npm token is stored. npm supports it on GitHub-hosted runners, GitLab.com shared runners and CircleCI cloud, with npm 11.5.1 or later and Node 22.14 or later. Elsewhere, use an `NPM_TOKEN`.

## What every CI needs

- The full git history and tags, so `cut` finds the last release.
- A git user name and email, so `cut` can commit.
- Write access to `main`, so the release commit and tag can be pushed.
- One release job at a time, so two merges don't race for the same version.

On npmjs.com, set the package's trusted publisher to your repo and workflow file. npm only trusts a package that already exists, so publish its first version by hand.

Pushing with nothing cut is a no-op, so the push step can run every time. A pipeline started by the release commit finds an empty `[Unreleased]` and releases nothing.

## GitHub Actions

```yaml
release:
  if: github.event_name == 'push' && github.ref == 'refs/heads/main'
  runs-on: ubuntu-latest
  concurrency:
    group: release
    cancel-in-progress: false
  permissions:
    contents: write
    id-token: write
  steps:
    - uses: actions/checkout@v4
      with:
        ref: main
        fetch-depth: 0
    - uses: actions/setup-node@v4
      with:
        node-version-file: .tool-versions
        cache: npm
    - run: npm ci
    - run: |
        git config user.name "github-actions[bot]"
        git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
    - id: cut
      run: npm run release -- cut
    - if: steps.cut.outputs.releases != '[]'
      run: git push --atomic origin HEAD:main --tags
    - run: npm run release -- publish
```

`cut` writes the new releases to `GITHUB_OUTPUT`, each with a notes file, so a later step can create the GitHub releases. A push with `GITHUB_TOKEN` starts no new workflow run. [use-is-mounted-ref's `ci.yml`](https://github.com/helderberto/use-is-mounted-ref/blob/main/.github/workflows/ci.yml) adds the GitHub release step.

## GitLab CI/CD

```yaml
release:
  image: node:24
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  resource_group: release
  variables:
    GIT_DEPTH: 0
  id_tokens:
    NPM_ID_TOKEN:
      aud: npm:registry.npmjs.org
    SIGSTORE_ID_TOKEN:
      aud: sigstore
  script:
    - npm ci
    - git config user.name "release-bot"
    - git config user.email "release-bot@users.noreply.gitlab.com"
    - npm run release -- cut
    - git push --atomic -o ci.skip "https://oauth2:${RELEASE_TOKEN}@${CI_SERVER_HOST}/${CI_PROJECT_PATH}.git" HEAD:${CI_DEFAULT_BRANCH} --tags
    - npm run release -- publish
```

`RELEASE_TOKEN` is a project access token with `write_repository`, stored as a masked CI/CD variable. `-o ci.skip` keeps the release commit from starting a pipeline.

## CircleCI

```yaml
version: 2.1

jobs:
  release:
    docker:
      - image: cimg/node:lts
    steps:
      - checkout
      - add_ssh_keys:
          fingerprints:
            - '<fingerprint of a deploy key with write access>'
      - run: git fetch --tags
      - run: npm ci
      - run: |
          git config user.name "release-bot"
          git config user.email "release-bot@users.noreply.github.com"
      - run: npm run release -- cut
      - run: git push --atomic origin HEAD:main --tags
      - run: |
          export NPM_ID_TOKEN=$(circleci run oidc get --claims '{"aud": "npm:registry.npmjs.org"}')
          npm run release -- publish

workflows:
  release:
    jobs:
      - release:
          serial-group: << pipeline.project.slug >>/release
          filters:
            branches:
              only: main
```

npm exchanges `NPM_ID_TOKEN` for a publish token. `serial-group` runs one release at a time.

## Buildkite

```yaml
steps:
  - label: Release
    branches: main
    concurrency: 1
    concurrency_group: my-package/release
    command: |
      git fetch --tags
      npm ci
      git config user.name "release-bot"
      git config user.email "release-bot@example.com"
      npm run release -- cut
      git push --atomic origin HEAD:main --tags
      npm config set //registry.npmjs.org/:_authToken "$$(buildkite-agent secret get NPM_TOKEN)"
      npm run release -- publish
```

`NPM_TOKEN` is a granular npm access token stored as a Buildkite secret. `$$` keeps Buildkite from interpolating the command when it uploads the pipeline.
