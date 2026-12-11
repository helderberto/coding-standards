export const NO_ENUMS = {
  selector: 'TSEnumDeclaration',
  message: 'Use an `as const` object and derive the union from it.',
} as const;

export const NO_EXPORT_ALL = {
  selector: 'ExportAllDeclaration',
  message: 'Name what a module exports: `export { a, b } from`, never `export *`.',
} as const;

export const NO_PARENT_IMPORTS = {
  selector:
    'ImportDeclaration[source.value=/^\\.\\.\\//], ExportNamedDeclaration[source.value=/^\\.\\.\\//], ImportExpression[source.value=/^\\.\\.\\//]',
  message: 'Import another folder through its alias, @/ or #/, never ../.',
} as const;

export const NO_LET = {
  selector: "VariableDeclaration[kind='let']",
  message: 'Use const and build new values instead of reassigning.',
} as const;

export const NO_PUSH = {
  selector: "CallExpression[callee.property.name='push']",
  message: 'Build a new array with spread or map instead of push.',
} as const;

export const NO_FETCH_MOCKS = {
  selector:
    "CallExpression[callee.object.name='vi'][callee.property.name='stubGlobal'][arguments.0.value='fetch'], CallExpression[callee.object.name='vi'][callee.property.name='spyOn'][arguments.1.value='fetch']",
  message: 'Mock HTTP with MSW handlers, not by replacing fetch.',
} as const;
