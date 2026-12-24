import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["build/", "docs/", "android/", "node_modules/", "design/", "codex-concepts/"] },
  js.configs.recommended,
  tseslint.configs.strict,
  tseslint.configs.stylistic,
  {
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      // tsc already reports unused code (noUnusedLocals / noUnusedParameters)
      "@typescript-eslint/no-unused-vars": "off",
      // shown as a warning so the remaining loose types stay visible
      "@typescript-eslint/no-explicit-any": "warn",
      "no-empty": ["error", { allowEmptyCatch: true }],
      "eqeqeq": ["error", "always", { null: "ignore" }],
      // records keyed by id are cleaned with delete; non-null "!" marks values the app state guarantees
      "@typescript-eslint/no-dynamic-delete": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  { files: ["tools/**"], languageOptions: { globals: { ...globals.node } } },
);
