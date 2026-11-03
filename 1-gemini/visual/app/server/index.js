import http from 'node:http';
import { PIPELINE_STAGES_3 } from '../src/concepts/concept3_data.js';
import { DUBAI_LANDMARKS } from '../src/data/complexLayout.js';

/**
 * ============================================================================
 * DEVMINUS · SOVEREIGN CYBER-FOUNDRY — BACKEND SERVER
 * ============================================================================
 * Provee endpoints REST con la estructura de los sectores del complejo
 * y referencias geográficas de Dubái, sin métricas inventadas ni perfil de hardware.
 */

const PORT = process.env.PORT || 4000;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.url === '/api/health') {
    res.writeHead(200);
    res.end(
      JSON.stringify({
        status: 'online',
        complex: 'DevMinus · Sovereign Cyber-Foundry 3D',
        timestamp: new Date().toISOString()
      })
    );
    return;
  }

  if (req.url === '/api/stages') {
    res.writeHead(200);
    res.end(
      JSON.stringify({
        totalStages: PIPELINE_STAGES_3.length,
        landmarks: DUBAI_LANDMARKS,
        stages: PIPELINE_STAGES_3
      })
    );
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
});

server.listen(PORT, () => {
  console.log(`[DevMinus API] Server running on http://localhost:${PORT}`);
});

