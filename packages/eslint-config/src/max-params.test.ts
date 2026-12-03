import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';

import { maxParams } from './max-params.ts';

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

const tooMany = (count: number) => ({ messageId: 'tooMany', data: { count: String(count) } });

ruleTester.run('max-params', maxParams, {
  valid: [
    'function book(business, client) {}',
    'const book = ({ business, client, session }) => business;',
    'function total(this: Prices, prices: number[], tax: number) {}',
    'prices.reduce((sum, price, index) => sum + price * index, 0);',
    'app.use(function handle(error, request, response) {});',
    'const handlers = { handle(error, request, response) {} };',
  ],
  invalid: [
    { code: 'function book(business, client, session) {}', errors: [tooMany(3)] },
    { code: 'const book = (business, client, session) => business;', errors: [tooMany(3)] },
    { code: 'const book = function (business, client, session) {};', errors: [tooMany(3)] },
    { code: 'class Booker { book(business, client, session) {} }', errors: [tooMany(3)] },
    {
      code: 'function total(this: Prices, prices: number[], tax: number, fee: number) {}',
      errors: [tooMany(3)],
    },
  ],
});
