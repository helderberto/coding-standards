import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';

import { noRenderHelpers } from './no-render-helpers.ts';

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const renderHelper = (name: string) => ({ messageId: 'renderHelper', data: { name } });

ruleTester.run('no-render-helpers', noRenderHelpers, {
  valid: [
    'function Header({ title }) { return <h1>{title}</h1>; }',
    'const Row = ({ item }) => <li>{item}</li>;',
    'class Panel extends Component { render() { return <div />; } }',
    '<FlatList renderItem={({ item }) => <Row item={item} />} />;',
    'const columns = [{ field: "name", renderCell: (params) => <Name {...params} /> }];',
    'const renderer = createRenderer();',
    'const rendered = render(<App />);',
  ],
  invalid: [
    {
      code: 'function renderHeader() { return <h1 />; }',
      errors: [renderHelper('renderHeader')],
    },
    {
      code: 'const renderItem = (item) => <li>{item}</li>;',
      errors: [renderHelper('renderItem')],
    },
    {
      code: 'const renderFooter = function () { return <footer />; };',
      errors: [renderHelper('renderFooter')],
    },
    {
      code: 'class Panel extends Component { renderTitle() { return <h2 />; } }',
      errors: [renderHelper('renderTitle')],
    },
    {
      code: 'class Panel extends Component { renderBody = () => <div />; }',
      errors: [renderHelper('renderBody')],
    },
  ],
});
