import type { Rule } from 'eslint';
import type { Node } from 'estree';

const RENDER_HELPER = /^render[A-Z]/;

const FUNCTION_TYPES = new Set([
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
]);

interface AnyNode {
  type: string;
  [key: string]: unknown;
}

const asNode = (value: unknown) => value as AnyNode | null | undefined;

const isFunction = (value: unknown) => FUNCTION_TYPES.has(asNode(value)?.type ?? '');

const nameOf = (value: unknown) => {
  const node = asNode(value);
  return node?.type === 'Identifier' ? (node.name as string) : undefined;
};

// JSX passed to a call goes to a renderer, as in render(<App />), so the result isn't JSX.
// A callback is different: items.map((item) => <li />) yields JSX.
const yieldsJsx = (value: unknown): boolean => {
  const node = asNode(value);
  switch (node?.type) {
    case 'JSXElement':
    case 'JSXFragment':
      return true;
    case 'ConditionalExpression':
      return yieldsJsx(node.consequent) || yieldsJsx(node.alternate);
    case 'LogicalExpression':
      return yieldsJsx(node.left) || yieldsJsx(node.right);
    case 'ArrayExpression':
      return (node.elements as unknown[]).some(yieldsJsx);
    case 'CallExpression':
      return (node.arguments as unknown[]).some((arg) => isFunction(arg) && returnsJsx(arg));
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'TSNonNullExpression':
      return yieldsJsx(node.expression);
    default:
      return false;
  }
};

// Collects a function's own returns, skipping nested functions.
const returnStatements = (value: unknown): AnyNode[] => {
  const node = asNode(value);
  if (typeof node?.type !== 'string' || isFunction(node)) {
    return [];
  }
  if (node.type === 'ReturnStatement') {
    return [node];
  }
  return Object.entries(node)
    .filter(([key]) => key !== 'parent')
    .flatMap(([, child]) => (Array.isArray(child) ? child : [child]))
    .flatMap(returnStatements);
};

const returnsJsx = (fn: unknown): boolean => {
  const body = asNode(asNode(fn)?.body);
  if (body?.type !== 'BlockStatement') {
    return yieldsJsx(body);
  }
  return (body.body as unknown[])
    .flatMap(returnStatements)
    .some((statement) => yieldsJsx(statement.argument));
};

// Object properties stay allowed: libraries such as MUI's DataGrid take render callbacks in config objects.
// A render prop goes inline in JSX, so it is never a declaration either.
export const noRenderHelpers: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Extract a component instead of declaring a render helper.' },
    messages: {
      renderHelper:
        '{{name}} renders JSX from a helper. Extract a component instead; for a library render prop, pass the callback inline.',
    },
    schema: [],
  },
  create(context) {
    const check = ({ node, name, fn }: { node: Node; name: string | undefined; fn: unknown }) => {
      if (name && RENDER_HELPER.test(name) && isFunction(fn) && returnsJsx(fn)) {
        context.report({ node, messageId: 'renderHelper', data: { name } });
      }
    };

    return {
      FunctionDeclaration: (node) => check({ node, name: nameOf(node.id), fn: node }),
      VariableDeclarator: (node) => check({ node, name: nameOf(node.id), fn: node.init }),
      MethodDefinition: (node) => check({ node, name: nameOf(node.key), fn: node.value }),
      PropertyDefinition: (node) => check({ node, name: nameOf(node.key), fn: node.value }),
    };
  },
};
