import { assertType, expectTypeOf, it } from 'vitest';

it('keeps the argument type', () => {
  expectTypeOf((value: string) => value)
    .parameter(0)
    .toEqualTypeOf<string>();
});

it('accepts a string', () => {
  assertType<string>('a');
});
