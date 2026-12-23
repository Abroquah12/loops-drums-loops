import type { NextConfig } from "next";

const config: NextConfig = {
  // Every page is static, so `next build` writes a plain site to ./out
  // that any host can serve. Remove this line if you add API routes.
  output: "export",
  // Writes /make/index.html rather than /make.html, which every static host understands.
  trailingSlash: true,
};

export default config;
