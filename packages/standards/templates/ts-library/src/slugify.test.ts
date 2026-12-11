import { slugify } from './slugify';

describe('slugify', () => {
  it('joins words with dashes and drops punctuation', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
  });
});
