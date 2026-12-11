import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';

import { propsInterface } from './props-interface.ts';

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const inlineProps = (name: string) => ({ messageId: 'inlineProps', data: { name } });

ruleTester.run('props-interface', propsInterface, {
  valid: [
    'function List({ filter }: Readonly<ListProps>) { return <ul />; }',
    'const Row = ({ item }: RowProps) => <li>{item}</li>;',
    'function List(props: Readonly<ListProps>) { return <ul />; }',
    'function toQuery({ page }: { page: number }) { return page; }',
    'items.map(({ id }: { id: string }) => <li key={id} />);',
  ],
  invalid: [
    {
      code: 'function List({ filter = {} }: Readonly<{ filter?: Filter }>) { return <ul />; }',
      errors: [inlineProps('List')],
    },
    {
      code: 'export function List({ filter }: { filter: Filter }) { return <ul />; }',
      errors: [inlineProps('List')],
    },
    {
      code: 'const Row = ({ item }: Readonly<{ item: string }>) => <li>{item}</li>;',
      errors: [inlineProps('Row')],
    },
    {
      code: 'const Row = memo(function Row({ item }: { item: string }) { return <li />; });',
      errors: [inlineProps('Row')],
    },
    {
      code: 'function List(props: Readonly<{ filter?: Filter }>) { return <ul />; }',
      errors: [inlineProps('List')],
    },
    {
      code: 'function List({ filter }: Readonly<ListProps & { extra?: string }>) { return <ul />; }',
      errors: [inlineProps('List')],
    },
  ],
});
