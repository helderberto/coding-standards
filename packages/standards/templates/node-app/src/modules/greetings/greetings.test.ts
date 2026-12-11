import { greet } from '#/modules/greetings/index.ts';

describe('greet', () => {
  it('greets a person by name', () => {
    expect(greet('Ada')).toBe('Hello, Ada');
  });
});
