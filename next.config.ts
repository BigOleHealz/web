import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produce a self-contained build artefact for Docker deployment.
  // Copies only the necessary files so the image stays small.
  output: "standalone",
};

export default nextConfig;
