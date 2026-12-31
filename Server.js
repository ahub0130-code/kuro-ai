const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SYSTEM_PROMPT = `তুমি Kuro AI, একটি সহায়ক বাংলা ও ইংরেজি চ্যাট অ্যাসিস্ট্যান্ট। সংক্ষিপ্ত ও স্পষ্ট উত্তর দাও।`;

app.post('/api/chat', async (req, res) => {
  try {
    const userMessage = (req.body?.message || req.body?.prompt || '').trim();
    if (!userMessage) {
      return res.status(400).json({ reply: 'মেসেজ খালি।' });
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      return res.status(500).json({ reply: 'API key সেট করা নেই।' });
    }

    const model = 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: userMessage }] }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('GEMINI_API_ERROR:', response.status, JSON.stringify(data));
      return res.status(response.status).json({
        reply: data?.error?.message || 'Gemini API থেকে এরর এসেছে।'
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || 'উত্তর পাওয়া যায়নি।';

    res.json({ reply });
  } catch (error) {
    console.error('SERVER_ERROR:', error);
    res.status(500).json({ reply: 'সার্ভারে সমস্যা হয়েছে।' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
