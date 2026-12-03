import { expect, it } from 'vitest';

it('collects items in order', () => {
  let last = '';
  const seen: string[] = [];
  for (const item of ['a', 'b']) {
    seen.push(item);
    last = item;
  }
  expect({ seen, last }).toEqual({ seen: ['a', 'b'], last: 'b' });
});
