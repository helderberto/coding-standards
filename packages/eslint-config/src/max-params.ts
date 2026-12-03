import type { Rule } from 'eslint';
import type { Function as FunctionNode } from 'estree';

const MAX_PARAMS = 2;

const isThisParam = (param: FunctionNode['params'][number]) =>
  param.type === 'Identifier' && param.name === 'this';

// typescript-eslint's max-params counts a typed `this` and every inline callback.
// This rule skips both: `this` only types the receiver, and the caller imposes a callback's signature.
export const maxParams: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'At most two parameters on a function we declare; pass an object.' },
    messages: {
      tooMany:
        'This function takes {{count}} parameters. Take at most 2, passing one options object for the rest, so callers name each value.',
    },
    schema: [],
  },
  create(context) {
    const check = (node: FunctionNode & Rule.NodeParentExtension) => {
      const count = node.params.filter((param) => !isThisParam(param)).length;
      if (count > MAX_PARAMS) {
        context.report({ node, messageId: 'tooMany', data: { count: String(count) } });
      }
    };

    return {
      FunctionDeclaration: check,
      'VariableDeclarator > ArrowFunctionExpression': check,
      'VariableDeclarator > FunctionExpression': check,
      'MethodDefinition > FunctionExpression': check,
    };
  },
};
