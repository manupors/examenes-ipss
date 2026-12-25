// Servidor REST local, sin dependencias, con el contrato de MockAPI.io. Datos en memoria.
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 3001);
const LATENCY_MS = Number(process.env.LATENCY_MS ?? 0); // simula una red móvil lenta
const hoursAgo = (h) => new Date(Date.now() - h * 3_600_000).toISOString();
let nextId = 1;
const base = [
  ['Luminaria apagada frente al colegio', 'El poste no enciende desde el lunes y la vereda queda a oscuras.', 'luminaria', 'alta', 'pendiente', 3],
  ['Bache profundo en la calzada', 'Los autos se desvían hacia la ciclovía para esquivarlo.', 'bache', 'alta', 'en_revision', 9],
  ['Microbasural en sitio eriazo', 'Escombros y bolsas acumuladas junto al paradero.', 'microbasural', 'media', 'pendiente', 26],
  ['Fuga de agua en la vereda', 'Sale agua de forma constante desde la cámara.', 'fuga_agua', 'alta', 'resuelto', 50],
  ['Señal PARE doblada', 'El disco quedó girado y no se ve desde la esquina.', 'senaletica', 'media', 'en_revision', 74],
];
let reports = [];
for (let i = 0; i < 24; i++) {
  const [title, description, category, priority, status, h] = base[i % base.length];
  reports.push({
    id: String(nextId++), clientId: `demo-${i + 1}`, title: i < 5 ? title : `${title} (sector ${Math.floor(i / 5) + 1})`,
    description, category, priority, status,
    location: { lat: -33.4372 - i * 0.002, lng: -70.6506 + i * 0.0015, accuracy: 12 },
    createdAt: hoursAgo(h + Math.floor(i / 5) * 96), updatedAt: hoursAgo(h + Math.floor(i / 5) * 96),
  });
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const send = (status, body) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Accept',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    });
    res.end(body === undefined ? undefined : JSON.stringify(body));
    if (req.method !== 'OPTIONS') console.log(`${req.method} ${req.url} ${status}`);
  };
  if (req.method === 'OPTIONS') return send(204);

  if (LATENCY_MS) await new Promise((r) => setTimeout(r, LATENCY_MS));

  const [, resource, id] = url.pathname.split('/');
  if (resource !== 'reports') return send(404, 'Not found');
  let body = {};
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return send(400, 'Invalid JSON'); }
  }
  if (!id) {
    if (req.method === 'POST') {
      const created = { ...body, id: String(nextId++) };
      reports.push(created);
      return send(201, created);
    }
    const term = (url.searchParams.get('title') ?? '').toLowerCase();
    const page = Number(url.searchParams.get('page') ?? 1);
    const limit = Number(url.searchParams.get('limit') ?? 10);
    const found = reports.filter((r) => r.title.toLowerCase().includes(term))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return send(200, found.slice((page - 1) * limit, page * limit));
  }
  const index = reports.findIndex((r) => r.id === id);
  if (index < 0) return send(404, 'Not found');
  if (req.method === 'GET') return send(200, reports[index]);
  if (req.method === 'DELETE') return send(200, reports.splice(index, 1)[0]);
  if (req.method === 'PUT' || req.method === 'PATCH') {
    reports[index] = { ...reports[index], ...body, id };
    return send(200, reports[index]);
  }
  return send(405, 'Method not allowed');
}).listen(PORT, () => console.log(`API local en http://localhost:${PORT}/reports`));
