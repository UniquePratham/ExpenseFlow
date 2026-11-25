/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  // tesseract.js spawns a worker from its own package directory and loads
  // language data at runtime. Bundling it rewrites those paths to a virtual
  // root that does not exist, so it must stay external and be traced instead.
  serverExternalPackages: ["tesseract.js"],
  outputFileTracingIncludes: {
    "/api/expenses/scan": [
      "./node_modules/tesseract.js/**/*",
      "./node_modules/tesseract.js-core/**/*",
    ],
  },
}

export default nextConfig
