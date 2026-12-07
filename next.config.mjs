/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['images.unsplash.com'],
  },
  experimental: {
    // Put the CSS inside the HTML instead of separate <link> files, so the first paint doesn't
    // wait on extra round trips (PageSpeed: ~0.6s of render-blocking requests). The site's CSS
    // is small, about 20KB compressed.
    inlineCss: true,
  },
};

export default nextConfig;
