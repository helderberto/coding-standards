# Lint rules from Testing Library, Playwright and MSW guidance

Testing Library, Playwright and MSW each publish best practices that the presets only partly enforced. The rules that catch a real mistake without a style debate join the presets:

- React tests use `userEvent` set up before `render`: `testing-library/prefer-user-event` and `prefer-user-event-setup`. `fireEvent` skips the events a real user triggers.
- Playwright specs locate elements the way a user finds them: `playwright/no-raw-locators`, `prefer-native-locators` and `no-get-by-title`. A CSS or XPath locator breaks when markup changes, and screen readers don't reliably read `title`.
- Every preset rejects `vi.stubGlobal('fetch')` and `vi.spyOn(globalThis, 'fetch')` in tests. HTTP mocks go through MSW handlers, which test the request the app really sends.

The rest of the guidance lives in the agents guides: MSW's handler layout and lifecycle, no request assertions, and Playwright's test isolation, `page.route` stubs and CI traces.

Considered: `vitest/no-restricted-matchers` on `toHaveClass` and `toHaveStyle`. The guides allow a styling assertion when style is the behavior, and the presets never allow disabling a rule, so it stays guidance. Also considered: `@typescript-eslint/no-floating-promises`, which needs type-aware linting in every preset; `playwright/missing-playwright-await` already catches most missed awaits. Also considered: a shared Playwright config package, left until a second project runs Playwright.
