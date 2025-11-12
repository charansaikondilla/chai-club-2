import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import viteCompression from 'vite-plugin-compression';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      // Base path for GitHub Pages (repo is hosted at https://charansaikondilla.github.io/ChaiClub)
      // This ensures assets and links are prefixed correctly during the build.
      base: '/ChaiClub/',
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        
        // PWA with Service Worker for caching
        VitePWA({
          registerType: 'autoUpdate',
          includeAssets: ['favicon.ico', '*.png', '*.jpg', '*.svg'],
          manifest: {
            name: 'Chai Club',
            short_name: 'ChaiClub',
            description: 'Premium tea experience with friends, games, and great vibes',
            theme_color: '#3D2C1D',
            background_color: '#F5F0E5',
            display: 'standalone',
            icons: [
              {
                src: '/ChaiClub/vite.svg',
                sizes: '192x192',
                type: 'image/svg+xml'
              }
            ]
          },
          workbox: {
            // Cache strategies for better performance
            runtimeCaching: [
              {
                // Cache images with Cache First strategy
                urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
                handler: 'CacheFirst',
                options: {
                  cacheName: 'images-cache',
                  expiration: {
                    maxEntries: 100,
                    maxAgeSeconds: 60 * 60 * 24 * 30 // 30 days
                  }
                }
              },
              {
                // Cache CSS/JS with Stale While Revalidate
                urlPattern: /\.(?:js|css)$/,
                handler: 'StaleWhileRevalidate',
                options: {
                  cacheName: 'static-resources',
                  expiration: {
                    maxEntries: 50,
                    maxAgeSeconds: 60 * 60 * 24 * 7 // 7 days
                  }
                }
              }
            ]
          }
        }),
        
        // Gzip compression
        viteCompression({
          algorithm: 'gzip',
          ext: '.gz',
          threshold: 1024
        }),
        
        // Brotli compression (better than gzip)
        viteCompression({
          algorithm: 'brotliCompress',
          ext: '.br',
          threshold: 1024
        })
      ],
      
      build: {
        // Enable minification
        minify: 'terser',
        terserOptions: {
          compress: {
            drop_console: true,
            drop_debugger: true
          }
        },
        
        // Code splitting for better caching
        rollupOptions: {
          output: {
            manualChunks: {
              'react-vendor': ['react', 'react-dom']
            },
            chunkFileNames: 'assets/js/[name]-[hash].js',
            entryFileNames: 'assets/js/[name]-[hash].js',
            assetFileNames: (assetInfo) => {
              const info = assetInfo.name.split('.');
              const ext = info[info.length - 1];
              if (/\.(png|jpe?g|svg|gif|webp)$/i.test(assetInfo.name)) {
                return `assets/images/[name]-[hash].${ext}`;
              }
              return `assets/[ext]/[name]-[hash].${ext}`;
            }
          }
        },
        
        chunkSizeWarningLimit: 1000,
        sourcemap: false,
        cssCodeSplit: true,
        assetsInlineLimit: 4096
      },
      
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
