# Playwright specs may use `page.locator()`

ADR 0019 turned on `playwright/no-raw-locators`. In the first project to upgrade, it failed 91 locators in 37 specs, and nearly all were right: they checked what no user sees, such as robots and Open Graph meta tags, canonical links, `html lang`, JSON-LD, and card fields inside a payment provider's iframe. No `getBy*` method reaches those.

The rule is dropped. `playwright/prefer-native-locators` stays: it rejects a CSS locator that a `getBy*` method could replace, such as `[role="button"]` or `[aria-label="Close"]`, which is the mistake the guide warns about. The agents guide still says to locate by role, label or text first.

Considered: `no-raw-locators` with an `allowed` list. Every project's head checks and iframes differ, so each would keep its own list.
