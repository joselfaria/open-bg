import type { NextConfig } from "next";

// O site vive em joselfaria.github.io/open-bg/, mas `next dev` deve
// continuar servindo na raiz — daí o basePath sair só no build.
const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isProd ? "/open-bg" : "",
  images: { unoptimized: true },
};

export default nextConfig;
