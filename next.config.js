module.exports = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: true,
  compiler: {
    styledComponents: true,
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Force CJS resolution for server build — @reduxjs/toolkit (via recharts)
      // ships legacy ESM under the "module" condition that can't be require()'d
      config.resolve.conditionNames = ['node', 'require', 'default'];
    }
    
    // Inline flag SVGs as raw strings to eliminate individual HTTP requests
    // Must be unshifted (added first) to override Next.js default SVG handling
    config.module.rules.unshift({
      test: /\.svg$/,
      include: /flag-icons[\\/]flags/,
      type: 'asset/source',
    });
    
    return config;
  },
};
