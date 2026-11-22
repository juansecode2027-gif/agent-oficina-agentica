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
const FIXED_PROYECTO_REAL_JSON_PATH = path.resolve(
  __dirname,
  '../../../3-claude/memoria/feed/paneles-proyecto.json'
);
const FIXED_PROYECTO_EXAMPLE_JSON_PATH = path.resolve(
  __dirname,
  '../../../2-contrato/datos-ejemplo/paneles-proyecto.ejemplo.json'
);
const FIXED_DECISIONES_REAL_JSON_PATH = path.resolve(
  __dirname,
  '../../../3-claude/memoria/feed/decisiones.json'
);
const FIXED_DECISIONES_EXAMPLE_JSON_PATH = path.resolve(
  __dirname,
  '../../../2-contrato/datos-ejemplo/decisiones.ejemplo.json'
);
const FIXED_ARCHIVADOR_REAL_JSON_PATH = path.resolve(
  __dirname,
  '../../../3-claude/memoria/feed/archivador.json'
);
const FIXED_ARCHIVADOR_EXAMPLE_JSON_PATH = path.resolve(
  __dirname,
  '../../../2-contrato/datos-ejemplo/archivador.ejemplo.json'
);

const ROUTE_REAL = '/__panel-agentes/real.json';
const ROUTE_EXAMPLE = '/__panel-agentes/ejemplo.json';
const ROUTE_LOOP = '/__panel-agentes/loop.json';
const ROUTE_PROYECTO_REAL = '/__paneles-proyecto/real.json';
const ROUTE_PROYECTO_EXAMPLE = '/__paneles-proyecto/ejemplo.json';
const ROUTE_DECISIONES_REAL = '/__decisiones/real.json';
const ROUTE_DECISIONES_EXAMPLE = '/__decisiones/ejemplo.json';
const ROUTE_ARCHIVADOR_REAL = '/__archivador/real.json';
const ROUTE_ARCHIVADOR_EXAMPLE = '/__archivador/ejemplo.json';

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
        } else if (cleanPath === ROUTE_PROYECTO_REAL) {
          targetFile = FIXED_PROYECTO_REAL_JSON_PATH;
        } else if (cleanPath === ROUTE_PROYECTO_EXAMPLE) {
          targetFile = FIXED_PROYECTO_EXAMPLE_JSON_PATH;
        } else if (cleanPath === ROUTE_DECISIONES_REAL) {
          targetFile = FIXED_DECISIONES_REAL_JSON_PATH;
        } else if (cleanPath === ROUTE_DECISIONES_EXAMPLE) {
          targetFile = FIXED_DECISIONES_EXAMPLE_JSON_PATH;
        } else if (cleanPath === ROUTE_ARCHIVADOR_REAL) {
          targetFile = FIXED_ARCHIVADOR_REAL_JSON_PATH;
        } else if (cleanPath === ROUTE_ARCHIVADOR_EXAMPLE) {
          targetFile = FIXED_ARCHIVADOR_EXAMPLE_JSON_PATH;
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
    // En el build estático (entregable web): copia los JSON de ejemplo del contrato a dist/
    closeBundle() {
      if (fs.existsSync(FIXED_EXAMPLE_JSON_PATH)) {
        const destDir = path.join(outDirAbs, '__panel-agentes');
        fs.mkdirSync(destDir, { recursive: true });
        fs.copyFileSync(FIXED_EXAMPLE_JSON_PATH, path.join(destDir, 'ejemplo.json'));
      }
      if (fs.existsSync(FIXED_PROYECTO_EXAMPLE_JSON_PATH)) {
        const destProyectoDir = path.join(outDirAbs, '__paneles-proyecto');
        fs.mkdirSync(destProyectoDir, { recursive: true });
        fs.copyFileSync(
          FIXED_PROYECTO_EXAMPLE_JSON_PATH,
          path.join(destProyectoDir, 'ejemplo.json')
        );
      }
      if (fs.existsSync(FIXED_DECISIONES_EXAMPLE_JSON_PATH)) {
        const destDecisionesDir = path.join(outDirAbs, '__decisiones');
        fs.mkdirSync(destDecisionesDir, { recursive: true });
        fs.copyFileSync(
          FIXED_DECISIONES_EXAMPLE_JSON_PATH,
          path.join(destDecisionesDir, 'ejemplo.json')
        );
      }
      if (fs.existsSync(FIXED_ARCHIVADOR_EXAMPLE_JSON_PATH)) {
        const destArchivadorDir = path.join(outDirAbs, '__archivador');
        fs.mkdirSync(destArchivadorDir, { recursive: true });
        fs.copyFileSync(
          FIXED_ARCHIVADOR_EXAMPLE_JSON_PATH,
          path.join(destArchivadorDir, 'ejemplo.json')
        );
      }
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

