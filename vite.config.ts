import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const STATIC_EMBEDDED_IMAGES: Array<{publicUrl: string; diskRelPath: string; mime: string}> = [
  {
    publicUrl: '/assets/aistudio/founder_clean.jpg',
    diskRelPath: 'public/assets/aistudio/founder_clean.jpg',
    mime: 'image/jpeg',
  },
  {
    publicUrl: '/assets/aistudio/hero_machinery_port.jpg',
    diskRelPath: 'public/assets/aistudio/hero_machinery_port.jpg',
    mime: 'image/jpeg',
  },
  {
    publicUrl: '/src/assets/images/mfg_cassava_line_1796883422237.jpg',
    diskRelPath: 'src/assets/images/mfg_cassava_line_1796883422237.jpg',
    mime: 'image/jpeg',
  },
  {
    publicUrl: '/src/assets/images/mfg_brick_block_1796883422779.jpg',
    diskRelPath: 'src/assets/images/mfg_brick_block_1796883422779.jpg',
    mime: 'image/jpeg',
  },
  {
    publicUrl: '/src/assets/images/mfg_soybean_oil_1796883421837.jpg',
    diskRelPath: 'src/assets/images/mfg_soybean_oil_1796883421837.jpg',
    mime: 'image/jpeg',
  },
  {
    publicUrl: '/src/assets/images/mfg_dump_trucks_1796883423793.jpg',
    diskRelPath: 'src/assets/images/mfg_dump_trucks_1796883423793.jpg',
    mime: 'image/jpeg',
  },
  {
    publicUrl: '/src/assets/images/hero_global_trade_1796883422171.jpg',
    diskRelPath: 'src/assets/images/hero_global_trade_1796883422171.jpg',
    mime: 'image/jpeg',
  },
];

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        async closeBundle(error?: Error): Promise<void> {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Generate a 100% standalone single-file static HTML export (dist/stocknsell-static.html)
          try {
            const distAssetsDir = path.join(distDir, 'assets');
            const cssFile = fs.existsSync(distAssetsDir)
              ? fs.readdirSync(distAssetsDir).find((f) => f.endsWith('.css'))
              : undefined;
            const cssContent = cssFile
              ? fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8')
              : '';

            const esbuild = await import('esbuild');
            const bundled = await esbuild.build({
              entryPoints: [path.resolve(__dirname, 'src/main.tsx')],
              bundle: true,
              write: false,
              format: 'iife',
              platform: 'browser',
              minify: true,
              loader: {'.css': 'empty'},
              define: {'process.env.NODE_ENV': '"production"'},
              alias: {'@': path.resolve(__dirname, '.')},
            });
            const iifeJs = bundled.outputFiles?.[0]?.text ?? '';

            const assetsMap: Record<string, string> = {};
            for (const item of STATIC_EMBEDDED_IMAGES) {
              const absImg = path.resolve(__dirname, item.diskRelPath);
              if (fs.existsSync(absImg)) {
                const b64 = fs.readFileSync(absImg).toString('base64');
                assetsMap[item.publicUrl] = `data:${item.mime};base64,${b64}`;
              }
            }

            const baseHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
            const safeCss = cssContent.replace(/<\/style>/gi, '<\\/style>');
            const safeAssets = JSON.stringify(assetsMap).replace(/<\/script>/gi, '<\\/script>');
            const safeJs = iifeJs.replace(/<\/script>/gi, '<\\/script>');

            const standaloneHtml = baseHtml
              .replace('</head>', () => `    <style>${safeCss}</style>\n  </head>`)
              .replace(
                '<script type="module" src="/src/main.tsx"></script>',
                () =>
                  `<script>window.__STOCKNSELL_ASSETS__=${safeAssets};</script>\n    <script>${safeJs}</script>`,
              );

            fs.writeFileSync(path.join(distDir, 'stocknsell-static.html'), standaloneHtml, 'utf8');
          } catch (staticErr) {
            console.warn('Standalone static HTML generation skipped:', staticErr);
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
