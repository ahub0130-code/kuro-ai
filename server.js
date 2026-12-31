const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SYSTEM_PROMPT = `
তুমি "Kuro AI", Ronju-র (R Anime) বানানো একটি স্মার্ট AI অ্যাসিস্ট্যান্ট।
সবসময় সহজ, বন্ধুত্বপূর্ণ বাংলায় (বা ইউজার যে ভাষায় লিখবে সেই ভাষায়) উত্তর দেবে।
অতিরিক্ত বড় লেকচার না দিয়ে সরাসরি ও কাজের উত্তর দেবে।
`;

app.post('/api/chat', async (req, res) => {
  try {
    const userMessage = req.body.message;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ reply: 'API Key পাওয়া যায়নি। Render Environment Variables চেক করো।' });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          },
          contents: [
            { role: 'user', parts: [{ text: userMessage }] }
          ]
        })
      }
    );

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'দুঃখিত, এই মুহূর্তে উত্তর দিতে পারছি না।';

    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ reply: 'সার্ভারে সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করো।' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
