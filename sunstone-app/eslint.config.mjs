import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // Inherited from SkillUp — there's existing usage of `any` that we'll
      // clean up progressively. Don't block builds on it for now.
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
      "prefer-const": "warn",
      "@typescript-eslint/ban-ts-comment": "warn",
      // Next.js Image vs <img> — warn (some legitimate cases exist)
      "@next/next/no-img-element": "warn",
    },
  },
  {
    // Generated / vendor / scripts — ignore lint entirely.
    ignores: [
      "**/.next/**",
      "**/node_modules/**",
      "**/dist/**",
      "**/prisma/migrations/**",
      "Untitled-1.js",
    ],
  },
];

export default eslintConfig;
