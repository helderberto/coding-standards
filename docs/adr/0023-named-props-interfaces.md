# Named props interfaces

The React presets require a component's props to use a named type, through the custom rule `helderberto/props-interface`. An inline object type, such as `Readonly<{ filter?: Filter }>`, kept coming back in review. A named interface, such as `ListProps`, reads better in the signature, can be exported and documented, and keeps a growing prop list out of the parameter.

The rule runs on `.tsx` files only, and only on components: functions named in PascalCase, including those wrapped in `memo()` or `forwardRef()`. Plain functions and callbacks keep inline types, so options objects in `.ts` files stay as they are.

Before release it flagged 187 components in corpore, 204 in sandwright, 11 in grove's site and 8 in helderberto.com, all real component props. Each project migrates with a codemod.

Considered: the rule for every function. It flagged about 1,950 places across the four projects, mostly options objects that a named type would not make clearer.
