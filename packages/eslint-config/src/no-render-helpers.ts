import type { Rule } from 'eslint';
import type { Node } from 'estree';

const RENDER_HELPER = /^render[A-Z]/;

const FUNCTION_TYPES = new Set(['ArrowFunctionExpression', 'FunctionExpression']);

const isFunction = (node: Node | null | undefined) => FUNCTION_TYPES.has(node?.type ?? '');

const nameOf = (node: Node | null | undefined) =>
  node?.type === 'Identifier' ? node.name : undefined;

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
    const check = ({ node, name }: { node: Node; name: string | undefined }) => {
      if (name && RENDER_HELPER.test(name)) {
        context.report({ node, messageId: 'renderHelper', data: { name } });
      }
    };

    return {
      FunctionDeclaration: (node) => check({ node, name: nameOf(node.id) }),
      VariableDeclarator: (node) => {
        if (isFunction(node.init)) {
          check({ node, name: nameOf(node.id) });
        }
      },
      MethodDefinition: (node) => check({ node, name: nameOf(node.key) }),
      PropertyDefinition: (node) => {
        if (isFunction(node.value)) {
          check({ node, name: nameOf(node.key) });
        }
      },
    };
  },
};
