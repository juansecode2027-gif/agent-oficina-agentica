import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';

function dashboardDataPlugin(): Plugin {
  const REAL_DIR = path.resolve(__dirname, '../../../3-claude/memoria/feed/dashboard');
  const EJEMPLO_DIR = path.resolve(__dirname, '../../../2-contrato/datos-ejemplo/dashboard');

  return {
    name: 'devminus-dashboard-data-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next();
        }

        const urlPath = req.url.split('?')[0];

        if (urlPath.startsWith('/__dashboard/real/') || urlPath.startsWith('/__dashboard/ejemplo/')) {
          const isReal = urlPath.startsWith('/__dashboard/real/');
          const subPath = isReal
            ? urlPath.replace('/__dashboard/real/', '')
            : urlPath.replace('/__dashboard/ejemplo/', '');

          // Evitar path traversal
          const safeSubPath = path.normalize(subPath).replace(/^(\.\.(\/|\\|$))+/, '');

          let targetFile: string;
          if (isReal) {
            targetFile = path.resolve(REAL_DIR, safeSubPath);
          } else {
            // Reemplazar .json final por .ejemplo.json si no lo tiene
            const fileName = safeSubPath.endsWith('.ejemplo.json')
              ? safeSubPath
              : safeSubPath.replace(/\.json$/, '.ejemplo.json');
            targetFile = path.resolve(EJEMPLO_DIR, fileName);

            // Si el archivo en 2-contrato local no tiene aún las explicaciones pero wt-d19 sí las tiene, usar wt-d19
            const wtTarget = path.resolve('C:/Users/juans/AppData/Local/Temp/wt-d19/2-contrato/datos-ejemplo/dashboard', fileName);
            if (fs.existsSync(wtTarget)) {
              try {
                const localContent = fs.existsSync(targetFile) ? fs.readFileSync(targetFile, 'utf-8') : '';
                if (!localContent.includes('"explicacion"')) {
                  targetFile = wtTarget;
                }
              } catch {}
            }
          }

          if (!fs.existsSync(targetFile)) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(JSON.stringify({ error: 'not_found', path: subPath }));
            return;
          }

          try {
            const content = fs.readFileSync(targetFile, 'utf-8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(content);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'read_error' }));
          }
          return;
        }

        return next();
      });
    },
    closeBundle() {
      // Copiar ejemplos a dist/__dashboard/ejemplo/ para despliegues estáticos
      const outDir = path.resolve(__dirname, 'dist/__dashboard/ejemplo');
      try {
        if (fs.existsSync(EJEMPLO_DIR)) {
          fs.cpSync(EJEMPLO_DIR, outDir, { recursive: true });
        }
      } catch (err) {
        console.warn('[dashboardDataPlugin] Warning al copiar ejemplos a dist:', err);
      }
    }
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    dashboardDataPlugin()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 5174,
    host: true,
    fs: {
      allow: [path.resolve(__dirname, '../../..')]
    }
  }
});
