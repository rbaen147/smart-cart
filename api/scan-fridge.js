// Vercel serverless function. The API key stays on the server.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'The API key is not set up yet.' });
  const { image, names } = req.body || {};
  if (typeof image !== 'string' || image.length > 3000000 || !Array.isArray(names))
    return res.status(400).json({ error: 'Send a smaller photo.' });
  const known = names.filter(n => typeof n === 'string' && n.length <= 40).slice(0, 200);
  const BUSY = 'The AI is busy right now. Please wait a minute and try again, or add your ingredients by hand.';
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        contents: [{ parts: [
          { inline_data: { mime_type: 'image/jpeg', data: image } },
          { text: 'Which of these ingredients can you clearly see in the photo? ' + JSON.stringify(known) +
            ' Reply with only a JSON array of the matching names, spelled exactly as listed. Do not guess. Reply [] if none.' }
        ] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    if (r.status === 429 || r.status === 503) return res.status(r.status).json({ error: BUSY });
    if (!r.ok) throw new Error('API ' + r.status + ' ' + await r.text());
    const data = await r.json();
    const text = data.candidates[0].content.parts.map(p => p.text || '').join('');
    const found = JSON.parse(text);
    res.status(200).json({ ingredients: known.filter(n => found.includes(n)) });
  } catch (e) {
    console.error(e);
    if (e.name === 'TimeoutError') return res.status(503).json({ error: BUSY });
    res.status(502).json({ error: 'The scan failed. Please try again.' });
  }
};
