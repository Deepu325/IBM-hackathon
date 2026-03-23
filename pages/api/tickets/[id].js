/**
 * Thin proxy – no business logic.
 * Forwards to Express backend: POST /api/tickets/:id/resolve
 */
export default async function handler(req, res) {
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed' });

  const { id } = req.query;

  try {
    const response = await fetch(`${process.env.BACKEND_URL}/api/tickets/${id}/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(502).json({ error: 'Backend unreachable', detail: err.message });
  }
}
