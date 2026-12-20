import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Plain anchors on purpose: the two locales have separate root layouts, so
    // a locale switch is a full document load, and the seasonal pre-paint
    // script needs a real navigation. The rule would push <Link> here anyway.
    files: ["app/**/*.tsx", "components/**/*.tsx"],
    rules: { "@next/next/no-html-link-for-pages": "off" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
