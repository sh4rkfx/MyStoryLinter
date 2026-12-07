import next from "eslint-config-next";
import nextTs from "eslint-config-next/typescript";

const config = [
  { ignores: ["node_modules/**", ".next/**", "out/**", "docs/reference/**", "test-results/**", "playwright-report/**", "next-env.d.ts"] },
  ...next,
  ...nextTs,
];

export default config;
