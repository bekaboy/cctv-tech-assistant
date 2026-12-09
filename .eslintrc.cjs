module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:jsx-a11y/recommended",
    "plugin:import/recommended",
    "plugin:import/typescript",
    "prettier",
  ],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    ecmaFeatures: { jsx: true },
    project: ["./tsconfig.base.json", "./apps/*/tsconfig.json", "./packages/*/tsconfig.json", "./tools/*/tsconfig.json"],
    tsconfigRootDir: __dirname,
  },
  plugins: [
    "@typescript-eslint",
    "react",
    "react-hooks",
    "jsx-a11y",
    "import",
  ],
  settings: {
    react: { version: "18.2" },
    "import/resolver": {
      typescript: { project: ["./tsconfig.base.json", "./apps/*/tsconfig.json", "./packages/*/tsconfig.json", "./tools/*/tsconfig.json"] },
      node: { extensions: [".ts", ".tsx", ".js", ".jsx", ".json"] },
    },
  },
  rules: {
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "@typescript-eslint/consistent-type-imports": "error",
    "import/no-unresolved": "error",
    "import/order": [
      "error",
      {
        "groups": ["builtin", "external", "internal", "parent", "sibling", "index"],
        "pathGroups": [
          { "pattern": "@cctv/**", "group": "internal", "position": "before" },
        ],
        "pathGroupsExcludedImportTypes": ["builtin"],
        "alphabetize": { "order": "asc", "caseInsensitive": true },
      },
    ],
    "jsx-a11y/anchor-is-valid": "off",
    "jsx-a11y/click-events-have-key-events": "warn",
    "jsx-a11y/no-noninteractive-element-interactions": "warn"
  },
  overrides: [
    {
      "files": ["**/*.test.ts", "**/*.test.tsx", "**/*.spec.ts", "**/*.spec.tsx"],
      "env": { "jest": true },
      "rules": { "@typescript-eslint/no-unused-vars": "off" },
    },
    {
      "files": ["**/*.config.ts", "**/*.config.js", "turbo.json", "pnpm-workspace.yaml"],
      "rules": { "@typescript-eslint/no-var-requires": "off" },
    },
    {
      // The SDK exposes wildcard subpaths with .js extensions for NodeNext; the import resolver
      // does not read package export maps, so TypeScript is the source of truth for this package.
      "files": ["tools/mcp-expo-server/**/*.ts"],
      "rules": { "import/no-unresolved": "off" },
    },
  ],
};