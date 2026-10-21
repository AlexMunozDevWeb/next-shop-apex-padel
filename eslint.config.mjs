import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Código generado por Prisma (gitignored)
    "src/generated/**",
  ]),
  {
    rules: {
      // Las rutas de imágenes de producto se resuelven siempre con
      // `resolveImageUrl` (src/modules/products/domain/imageUrl.ts) para
      // soporta por igual archivos estáticos y URLs de Cloudinary.
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value='/products']",
          message:
            "No construyas rutas de imágenes a mano. Usa resolveImageUrl() de @/modules/products/domain.",
        },
        {
          selector: "TemplateLiteral[quasis.0.value.raw='/products/']",
          message:
            "No construyas rutas de imágenes a mano. Usa resolveImageUrl() de @/modules/products/domain.",
        },
      ],
    },
  },
]);

export default eslintConfig;
