# React presets reject render helpers

A `renderHeader()` function or method returns JSX from inside a component, so it shares the parent's state and props without naming its own, can't hold hooks, and re-renders with the parent. A component does the same job with its own props, its own hooks and its own tests. The React presets add `helderberto/no-render-helpers`, which reports any function, method or class field named `render` plus a capital letter.

Libraries that need a render callback still work. A render prop is passed inline in JSX (`renderItem={(item) => <Row item={item} />}`), which is not a declaration, and callbacks inside config objects (`renderCell` in a column definition) are allowed. Tests are skipped, because a `renderCounter()` setup helper there calls Testing Library's `render`, not JSX.

When a component grows too large, the agents guides say to split it into a custom hook for lifecycle and state, pure functions for logic, and smaller components for markup.

Considered: `no-restricted-syntax` selectors, which would replace the base preset's own list instead of adding to it, and `@eslint-react`'s rules, none of which targets render helpers.
