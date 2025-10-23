/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow the Next.js dev client and assets to be served to your LAN HTTPS origin
  // to avoid cross-origin dev requests causing 404s.
  allowedDevOrigins: [
    'https://localhost:3002',
    'https://127.0.0.1:3002',
    // Add your LAN IP origin(s) here. You can add more if IP changes.
    'https://10.96.29.57:3002',
     'https://0.0.0.0:3002'
  ],
  async rewrites() {
    return [
      { source: '/favicon.ico', destination: '/favicon.svg' },
    ]
  },
}

module.exports = nextConfig
