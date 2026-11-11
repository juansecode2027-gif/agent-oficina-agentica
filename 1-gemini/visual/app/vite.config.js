import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Rutas fijas e inmutables en disco (nunca se construyen a partir de parámetros de la URL)
const FIXED_REAL_JSON_PATH = path.resolve(
  __dirname,
  '../../../3-claude/memoria/feed/panel-agentes.json'
);
const FIXED_EXAMPLE_JSON_PATH = path.resolve(
  __dirname,
  '../../../2-contrato/datos-ejemplo/panel-agentes.ejemplo.json'
);
const FIXED_LOOP_JSON_PATH = path.resolve(
  __dirname,
  '../../../3-claude/memoria/feed/loop.json'
);

const ROUTE_REAL = '/__panel-agentes/real.json';
const ROUTE_EXAMPLE = '/__panel-agentes/ejemplo.json';
const ROUTE_LOOP = '/__panel-agentes/loop.json';

function panelAgentesContractPlugin() {
  let outDirAbs = path.resolve(__dirname, 'dist');

  return {
    name: 'devminus-panel-agentes-contract',
    configResolved(resolvedConfig) {
      outDirAbs = path.resolve(resolvedConfig.root, resolvedConfig.build.outDir);
    },
    // Solo en modo dev: sirve únicamente rutas fijas desde disco
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next();
        }

        const cleanPath = req.url.split('?')[0];
        let targetFile = null;

        if (cleanPath === ROUTE_REAL) {
          targetFile = FIXED_REAL_JSON_PATH;
        } else if (cleanPath === ROUTE_EXAMPLE) {
          targetFile = FIXED_EXAMPLE_JSON_PATH;
        } else if (cleanPath === ROUTE_LOOP) {
          targetFile = FIXED_LOOP_JSON_PATH;
        } else {
          return next();
        }

        if (!fs.existsSync(targetFile)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify({ error: 'not_found' }));
          return;
        }

        try {
          const body = fs.readFileSync(targetFile, 'utf-8');
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(body);
        } catch (_err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'read_error' }));
        }
      });
    },
    // En el build estático (entregable web): copia el JSON de ejemplo a dist/__panel-agentes/ejemplo.json
    closeBundle() {
      if (!fs.existsSync(FIXED_EXAMPLE_JSON_PATH)) return;
      const destDir = path.join(outDirAbs, '__panel-agentes');
      fs.mkdirSync(destDir, { recursive: true });
      fs.copyFileSync(FIXED_EXAMPLE_JSON_PATH, path.join(destDir, 'ejemplo.json'));
    }
  };
}

export default defineConfig({
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false
  },
  plugins: [panelAgentesContractPlugin()]
});

