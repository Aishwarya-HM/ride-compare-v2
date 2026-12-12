const BASE = '/api/v1';

export async function postCompare(body) {
  const r = await fetch(`${BASE}/compare`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
  if (!r.ok) { const e = await r.json().catch(()=>({error:'Unknown'})); throw new Error(e.error||`HTTP ${r.status}`); }
  return r.json();
}

export async function fetchHistory(params={}) {
  const q = new URLSearchParams(params).toString();
  const r = await fetch(`${BASE}/history?${q}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export async function fetchInsights() {
  const r = await fetch(`${BASE}/insights`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export async function prepareBooking(service, tripData) {
  const r = await fetch(`${BASE}/book/prepare`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ service, tripData }) });
  if (!r.ok) { const e = await r.json().catch(()=>({error:'Unknown'})); throw new Error(e.error||`HTTP ${r.status}`); }
  return r.json();
}

export async function confirmBooking(service, tripData, searchId) {
  const r = await fetch(`${BASE}/book/confirm`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ service, tripData, searchId }) });
  if (!r.ok) { const e = await r.json().catch(()=>({error:'Unknown'})); throw new Error(e.error||`HTTP ${r.status}`); }
  return r.json();
}

export function streamAgent(query, sessionId, onEvent) {
  const ctrl = new AbortController();
  fetch(`${BASE}/agent/run`, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({ query, sessionId }),
    signal: ctrl.signal
  }).then(async res => {
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream:true });
      const lines = buf.split('\n');
      buf = lines.pop();
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try { onEvent(JSON.parse(line.slice(6))); } catch {}
        }
      }
    }
  }).catch(e => { if (e.name !== 'AbortError') onEvent({ type:'error', error: e.message }); });
  return () => ctrl.abort();
}
