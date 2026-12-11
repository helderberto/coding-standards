import type { Rule } from 'eslint';
import type { Node } from 'estree';

const COMPONENT_NAME = /^[A-Z]/;

interface AnyNode {
  type: string;
  [key: string]: unknown;
}

const asNode = (value: unknown) => value as AnyNode | null | undefined;

const nameOf = (value: unknown) => {
  const node = asNode(value);
  return node?.type === 'Identifier' ? (node.name as string) : undefined;
};

const hasTypeLiteral = (value: unknown): boolean => {
  const node = asNode(value);
  if (!node || typeof node.type !== 'string') {
    return false;
  }
  if (node.type === 'TSTypeLiteral') {
    return true;
  }
  return Object.entries(node)
    .filter(([key]) => key !== 'parent')
    .flatMap(([, child]) => (Array.isArray(child) ? child : [child]))
    .some(hasTypeLiteral);
};

// A component's props are its first parameter, with or without a default.
const propsType = (fn: AnyNode) => {
  const [first] = (fn.params as AnyNode[] | undefined) ?? [];
  const param = first?.type === 'AssignmentPattern' ? asNode(first.left) : first;
  return param?.typeAnnotation;
};

const outsideCalls = (node: AnyNode | null | undefined): AnyNode | null | undefined =>
  node?.type === 'CallExpression' ? outsideCalls(asNode(node.parent)) : node;

// The component's name: its own, or the variable that holds it, through wrappers such as memo().
const componentName = (fn: AnyNode) => {
  const own = nameOf(fn.id);
  if (own) {
    return own;
  }
  const holder = outsideCalls(asNode(fn.parent));
  return holder?.type === 'VariableDeclarator' ? nameOf(holder.id) : undefined;
};

export const propsInterface: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Type component props with a named interface, not an inline object type.',
    },
    messages: {
      inlineProps:
        '{{name}} types its props inline. Declare an interface, such as {{name}}Props, and use it.',
    },
    schema: [],
  },
  create(context) {
    const check = (node: Node) => {
      const fn = node as unknown as AnyNode;
      const name = componentName(fn);
      if (name && COMPONENT_NAME.test(name) && hasTypeLiteral(propsType(fn))) {
        context.report({ node, messageId: 'inlineProps', data: { name } });
      }
    };

    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
    };
  },
};
