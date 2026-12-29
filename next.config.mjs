/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    // Keep freshly visited RSC payloads in the client router cache so switching
    // between dashboard modules does not re-run the session + DB queries on the server.
    staleTimes: {
      dynamic: 30,
    },
    // Start the server request while the pointer is over a link, so a click lands on cached content.
    dynamicOnHover: true,
  },
}

export default nextConfig
