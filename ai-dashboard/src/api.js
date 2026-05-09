// Thin client for the FastAPI backend in D:\app.
// In dev, requests go through Vite's proxy (vite.config.js).
// In prod, set VITE_API_BASE in .env to the absolute URL.

const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

const url = (path) => `${BASE}${path}`;

// Default headers — the ngrok-skip-browser-warning header bypasses the free-tier
// HTML interstitial that would otherwise replace JSON responses with a warning page.
const baseHeaders = { 'ngrok-skip-browser-warning': 'true' };
const jsonHeaders = { ...baseHeaders, 'Content-Type': 'application/json' };

async function jsonOrThrow(res) {
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body?.detail) msg = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail);
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  return res.json();
}

export async function startHeal({ contract_source, contract_address, tvl_estimate = 0 }) {
  const res = await fetch(url('/heal'), {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ contract_source, contract_address, tvl_estimate: Number(tvl_estimate) || 0 }),
  });
  return jsonOrThrow(res); // { pipeline_id, status }
}

export async function getPipeline(pipelineId) {
  return jsonOrThrow(await fetch(url(`/pipeline/${pipelineId}`), { headers: baseHeaders }));
}

export async function getKbHealth() {
  return jsonOrThrow(await fetch(url('/kb/health'), { headers: baseHeaders }));
}

export async function pausePipeline(pipelineId, approver_1, approver_2) {
  const res = await fetch(url(`/pipeline/${pipelineId}/pause`), {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ approver_1, approver_2 }),
  });
  return jsonOrThrow(res);
}

export async function forceRollback(pipelineId, approver_1, approver_2) {
  const res = await fetch(url(`/pipeline/${pipelineId}/force-rollback`), {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ approver_1, approver_2 }),
  });
  return jsonOrThrow(res);
}

export async function injectAnomaly(pipelineId) {
  const res = await fetch(url(`/demo/inject-anomaly/${pipelineId}`), { method: 'POST', headers: baseHeaders });
  return jsonOrThrow(res);
}

export async function getTrace(pipelineId) {
  // 503 → tracing not configured; 404 → trace not flushed yet (LangSmith is async).
  const res = await fetch(url(`/pipeline/${pipelineId}/trace`), { headers: baseHeaders });
  if (res.status === 503) return { unavailable: true };
  if (res.status === 404) return { notReady: true };
  return jsonOrThrow(res); // { run_id, langsmith_url, status, total_tokens, spans[] }
}

export async function manualDeploy(pipelineId, { patch_source, explanation, approver_1, approver_2, addressed_vulns = [] }) {
  const res = await fetch(url(`/pipeline/${pipelineId}/manual-deploy`), {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ patch_source, explanation, approver_1, approver_2, addressed_vulns }),
  });
  return jsonOrThrow(res);
}

// Open an SSE stream for a pipeline. Returns the EventSource so the caller can close it.
// onEvent receives parsed { node, state, error?, anomalies? } payloads.
export function streamPipeline(pipelineId, onEvent, onError) {
  const es = new EventSource(url(`/pipeline/${pipelineId}/stream`));
  es.addEventListener('node_complete', (e) => {
    try { onEvent(JSON.parse(e.data)); } catch (err) { onError?.(err); }
  });
  es.addEventListener('ping', () => { /* keep-alive, ignore */ });
  es.onerror = (e) => { onError?.(e); };
  return es;
}
