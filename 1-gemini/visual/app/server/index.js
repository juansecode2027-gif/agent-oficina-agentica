import http from 'node:http';
import { PIPELINE_STAGES, HARDWARE_PROFILE, DUBAI_LANDMARKS } from '../src/data/complexLayout.js';

/**
 * ============================================================================
 * DUBAI AGENTIC MEGAFACTORY — BACKEND TELEMETRY & ORCHESTRATION SERVER
 * ============================================================================
 * Provee endpoints REST en tiempo real para el estado de las bodegas,
 * métricas de Supabase/RAG/LangSmith/Guardrails y despachos del Helicóptero
 * Ejecutivo hacia Producción.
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
        complex: 'Dubai Agentic Megafactory 3D (Hybrid Concept A+B)',
        hardwareProfile: HARDWARE_PROFILE,
        timestamp: new Date().toISOString()
      })
    );
    return;
  }

  if (req.url === '/api/stages') {
    res.writeHead(200);
    res.end(
      JSON.stringify({
        totalStages: PIPELINE_STAGES.length,
        landmarks: DUBAI_LANDMARKS,
        stages: PIPELINE_STAGES
      })
    );
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
});

server.listen(PORT, () => {
  console.log(`[Dubai Megafactory API] Telemetry server running on http://localhost:${PORT}`);
});

