/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const configuredBackend = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    const backendOrigin = configuredBackend.replace(/\/+$/, "").replace(/\/api$/, "");
    return [{ source: "/api/:path*", destination: `${backendOrigin}/api/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
