# Testing

How projects on these standards test, where each rule comes from, and which ones lint enforces.

The rules themselves are in [`agents/general.md`](../agents/general.md) and [`agents/react-app.md`](../agents/react-app.md); the lint rules and the reasons for them are in [ADR 0010](./adr/0010-testing-library-lint-rules.md), [ADR 0011](./adr/0011-vitest-playwright-and-a11y-lint-rules.md) and [ADR 0019](./adr/0019-testing-best-practices-lint-rules.md).

## Sources

The rules adapt these upstream guides:

- [Testing Library's guiding principles](https://testing-library.com/docs/guiding-principles/) and [query priority](https://testing-library.com/docs/queries/about/#priority): "The more your tests resemble the way your software is used, the more confidence they can give you."
- [Playwright's best practices](https://playwright.dev/docs/best-practices): test what users see, isolate every test, use user-facing locators and assertions that wait and retry, and stub what you don't control.
- [MSW's best practices](https://mswjs.io/docs/best-practices/structuring-handlers): handlers for the happy path, per-test overrides, and [no request assertions](https://mswjs.io/docs/best-practices/avoid-request-assertions).

## One principle

A test does what a user does and checks what a user sees. It never reaches into the implementation: no component internals, class names or CSS, and no checks that a request was sent.

So a refactor that keeps behavior passes every test, and a test fails only when a user would notice.

## Two kinds of tests, two ways to mock HTTP

```mermaid
flowchart LR
  subgraph Vitest["Unit and integration: Vitest"]
    T1[Test] --> C1[Component or module]
    C1 -->|fetch| MSW[MSW setupServer]
  end
  subgraph PW["End-to-end: Playwright"]
    T2[Spec] --> B[Real browser]
    B --> App[Running app]
    App -->|own API| API[(Project API)]
    App -->|third party| R[page.route stub]
  end
```

### Unit and integration tests mock HTTP with MSW

MSW intercepts requests at the network layer, so the code under test calls the real `fetch` or HTTP client it uses in production. Compared with stubbing `fetch`:

- A test doesn't depend on how the code makes a request. Changing the HTTP client or the query library doesn't break it.
- One set of handlers serves every test, and the dev server or Storybook too. Each mock is written once and typed against the API, so it can't silently drift from the API.
- An unhandled request fails the test (`onUnhandledFrame: 'error'`). A forgotten mock can't make a real network call.

Lint enforces it: every preset rejects `vi.stubGlobal('fetch')` and `vi.spyOn(globalThis, 'fetch')` in tests.

Base handlers answer the happy path: the response a request gets when everything works. A test that needs an error or an edge case overrides one handler for itself, and the reset after each test removes the override:

```mermaid
sequenceDiagram
  participant S as Vitest setup
  participant T as Test
  participant M as MSW server
  S->>M: listen({ onUnhandledFrame: 'error' })
  T->>M: server.use(http.get('/user', 500))
  T->>T: render, act as the user
  T->>T: assert the error message the user sees
  S->>M: resetHandlers() after each test
  S->>M: close() after all tests
```

A test doesn't assert that a request was made or what its body held. When validation matters, the handler checks the request and returns a 400, and the test asserts what the user then sees.

### End-to-end tests mock with Playwright's own `page.route`

An end-to-end test runs the real app against the project's own API, so it mocks nothing the project controls. It stubs only third-party services, such as payments, maps or analytics, with Playwright's built-in `page.route`:

- It ships with Playwright. The app needs no service worker or test-only code.
- Each stub belongs to one page in one browser context, so tests stay isolated and can run in parallel.
- Running against the real API is what makes the test end to end. A mocked API would only repeat what the integration tests already cover.

## What lint enforces and what agents follow

| Rule                                                    | Source          | How                                                                       |
| ------------------------------------------------------- | --------------- | ------------------------------------------------------------------------- |
| Query by role, then label, then text                    | Testing Library | Testing Library lint rules, then guidance                                 |
| `userEvent.setup()`, never `fireEvent`                  | Testing Library | `testing-library/prefer-user-event`, `prefer-user-event-setup`            |
| No class name or CSS assertions                         | Testing Library | guidance: allowed when the style is the behavior                          |
| User-facing Playwright locators, no CSS, XPath or title | Playwright      | `playwright/no-raw-locators`, `prefer-native-locators`, `no-get-by-title` |
| Web-first assertions, awaited                           | Playwright      | `playwright/prefer-web-first-assertions`, `missing-playwright-await`      |
| Isolated tests, sign-in once in a setup project         | Playwright      | guidance                                                                  |
| Third-party stubs with `page.route`                     | Playwright      | guidance                                                                  |
| Traces `on-first-retry` on CI                           | Playwright      | guidance                                                                  |
| HTTP mocked with MSW, never by replacing `fetch`        | MSW             | `no-restricted-syntax` in every preset                                    |
| One `setupServer`, overrides through `server.use()`     | MSW             | guidance                                                                  |
| No request assertions                                   | MSW             | guidance                                                                  |
