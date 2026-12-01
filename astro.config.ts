import { defineConfig, envField } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { satteri } from "@astrojs/markdown-satteri";
import satteriCallouts from "satteri-callouts";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import config from "./astro-paper.config";

export default defineConfig({
  site: config.site.url,
  prefetch: false,
  image: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "blogfiles.feng.moe",
        pathname: "/images/**",
      },
    ],
    breakpoints: [400, 720, 1080, 1440],
  },
  integrations: [
    mdx(),
    react(),
    sitemap({
      filter: page =>
        config.features?.showArchives !== false || !page.endsWith("/archives/"),
    }),
  ],
  i18n: {
    locales: ["zh"],
    defaultLocale: "zh",
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    processor: satteri({
      hastPlugins: [
        satteriCallouts(),
        {
          name: "article-images",
          element: {
            filter: ["img"],
            visit(node, ctx) {
              const src = node.properties?.src;
              if (
                typeof src === "string" &&
                src.startsWith("https://blogfiles.feng.moe/images/") &&
                /\.(?:gif|jpe?g|png|webp)$/i.test(new URL(src).pathname)
              ) {
                ctx.setProperty(node, "layout", "constrained");
                ctx.setProperty(
                  node,
                  "sizes",
                  "auto, (max-width: 46rem) calc(100vw - 2.5rem), 44rem"
                );
                ctx.setProperty(node, "data-original-src", src);
              }
              if (!node.properties?.loading) {
                ctx.setProperty(node, "loading", "lazy");
              }
              if (!node.properties?.decoding) {
                ctx.setProperty(node, "decoding", "async");
              }
            },
          },
        },
      ],
    }),
    shikiConfig: {
      themes: { light: "github-light-default", dark: "nord" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      cssCodeSplit: false,
    },
    ssr: {
      external: ["@iconify-json/tabler"],
    },
  },
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },
  experimental: {
    incrementalBuild: true,
  },
});
