import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';
import http from 'http';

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

// Puente del Chat RAG: el navegador habla con /__rag/buscar y aquí se añade la clave del buscador local
// (3-claude/rag/servidor.py). La clave nunca llega al navegador. Solo responde a peticiones del propio computador:
// este servidor de desarrollo está abierto a la red local y esa red no debe poder consultar la documentación.
function ragProxyPlugin(): Plugin {
  const SESION = path.resolve(__dirname, '../../../3-claude/arnes/estado-local/rag-servidor.json');
  const MAXIMO = 4096;
  const LOCALES = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
  // Lista fija: el navegador no elige a qué ruta del buscador se llega. Redactar llama a Claude y tarda más.
  // Observabilidad (A111): 👍/👎, revisión, fallos y la bandeja «No sé por revisar»; no llama a ningún modelo.
  const RUTAS: Record<string, { destino: string; espera: number }> = {
    '/__rag/buscar': { destino: '/api/buscar', espera: 60000 },
    '/__rag/redactar': { destino: '/api/redactar', espera: 150000 },
    '/__rag/observabilidad': { destino: '/api/observabilidad', espera: 30000 },
  };

  return {
    name: 'devminus-rag-proxy-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const nombre = req.url?.split('?')[0] ?? '';
        if (!Object.prototype.hasOwnProperty.call(RUTAS, nombre)) return next();
        const ruta = RUTAS[nombre];
        const responder = (codigo: number, cuerpo: string) => {
          res.statusCode = codigo;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(cuerpo);
        };
        const fallar = (codigo: number, error: string) => responder(codigo, JSON.stringify({ error }));

        const host = req.headers.host || '';
        const origen = req.headers.origin;
        const sitio = req.headers['sec-fetch-site'];
        if (req.method !== 'POST') return fallar(405, 'Método no permitido');
        if (!LOCALES.includes(req.socket.remoteAddress || '')) return fallar(403, 'El Chat RAG solo funciona en este computador');
        if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host)) return fallar(403, 'Host no permitido');
        if (origen && origen !== `http://${host}`) return fallar(403, 'Origen no permitido');
        if (sitio && sitio !== 'same-origin') return fallar(403, 'Origen no permitido');
        if (!String(req.headers['content-type'] || '').startsWith('application/json')) return fallar(415, 'Se espera JSON');

        const partes: Buffer[] = [];
        let largo = 0;
        req.on('data', (d: Buffer) => {
          largo += d.length;
          if (largo <= MAXIMO) partes.push(d);
        });
        req.on('end', () => {
          if (largo === 0 || largo > MAXIMO) return fallar(413, 'Pregunta demasiado grande o vacía');
          let sesion: { puerto: number; clave: string };
          try {
            sesion = JSON.parse(fs.readFileSync(SESION, 'utf-8'));
          } catch {
            return fallar(503, 'El buscador no está encendido');
          }
          if (!Number.isInteger(sesion.puerto) || sesion.puerto < 1024 || sesion.puerto > 65535) return fallar(503, 'El buscador no está encendido');
          const cuerpo = Buffer.concat(partes);
          const pedido = http.request(
            {
              host: '127.0.0.1',
              port: sesion.puerto,
              path: ruta.destino,
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Content-Length': cuerpo.length, 'X-Clave': sesion.clave },
              timeout: ruta.espera,
            },
            (r) => {
              const salida: Buffer[] = [];
              r.on('data', (d: Buffer) => salida.push(d));
              r.on('end', () => responder(r.statusCode || 502, Buffer.concat(salida).toString('utf-8')));
            }
          );
          pedido.on('timeout', () => pedido.destroy(new Error('tiempo agotado')));
          pedido.on('error', () => fallar(503, 'El buscador no está encendido'));
          pedido.end(cuerpo);
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    dashboardDataPlugin(),
    ragProxyPlugin()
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
      allow: [path.resolve(__dirname, '../../..')],
      // La clave del buscador (estado-local), el índice y las trazas no se sirven nunca por /@fs.
      // Los cuatro primeros son los que Vite trae por defecto: al escribir `deny` se reemplazan, así que se repiten.
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/estado-local/**', '**/3-claude/db/**', '**/episodica/**']
    }
  }
});
