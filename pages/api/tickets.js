/**
 * Thin proxy – no business logic.
 * Forwards to Express backend: GET/POST /api/tickets
 */
export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed' });

  try {
    const response = await fetch(`${process.env.BACKEND_URL}/api/tickets`, {
      method: req.method,
      headers: { 'Content-Type': 'application/json' },
      ...(req.method === 'POST' && { body: JSON.stringify(req.body) }),
    });
    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(502).json({ error: 'Backend unreachable', detail: err.message });
  }
}
