// Proxy seguro hacia Gemini: la API key vive solo en el servidor (variable de entorno).
// La imagen del recibo se envía a Gemini y se descarta; aquí no se guarda nada.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'Falta configurar GEMINI_API_KEY en el servidor' });
  const { parts } = req.body || {};
  if (!Array.isArray(parts) || !parts.length) return res.status(400).json({ error: 'Solicitud inválida' });
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2, thinkingConfig: { thinkingBudget: 0 } }
      })
    });
    const d = await r.json();
    if (!r.ok) return res.status(502).json({ error: d?.error?.message || 'Error al consultar Gemini' });
    res.status(200).json({ text: d.candidates?.[0]?.content?.parts?.[0]?.text || '' });
  } catch (e) {
    res.status(500).json({ error: 'Error interno al consultar la IA' });
  }
};
