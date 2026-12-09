import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // The backend runs on 8080 by default. The proxy keeps the browser on localhost:3000 so that the session cookie
  // and OAuth redirects are same-origin, which mirrors production and avoids CORS/cookie problems.
  const apiTarget = env.VITE_DEV_API_TARGET || 'http://localhost:8080';

  return {
    plugins: [react()],
    envPrefix: ['VITE_', 'REACT_APP_'],
    server: {
      port: 3000,
      proxy: {
        '/api': { target: apiTarget, changeOrigin: false },
        '/local': { target: apiTarget, changeOrigin: false },
        '/oauth2': { target: apiTarget, changeOrigin: false },
        '/login/oauth2': { target: apiTarget, changeOrigin: false },
        '/logout': { target: apiTarget, changeOrigin: false },
      },
    },
    build: {
      outDir: 'build',
      sourcemap: false,
    },
    esbuild: {
      loader: 'jsx',
      include: /src\/.*\.[jt]sx?$/,
      exclude: [],
    },
    optimizeDeps: {
      esbuildOptions: {
        loader: {
          '.js': 'jsx',
        },
      },
    },
  };
});
