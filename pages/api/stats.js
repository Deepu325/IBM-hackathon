/**
 * Thin proxy – no business logic.
 * Forwards to Express backend: GET /api/tickets (stats are embedded in the response)
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const response = await fetch(`${process.env.BACKEND_URL}/api/tickets`);
    const data = await response.json();
    return res.status(response.status).json(data.stats || {});
  } catch (err) {
    return res.status(502).json({ error: 'Backend unreachable', detail: err.message });
  }
}
