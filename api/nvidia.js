const axios = require('axios');

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
// This function will be triggered when a POST request is made to /api/nvidia
module.exports = async (req, res) => {
  if (req.method === 'POST') {
    if (!NVIDIA_API_KEY) {
      return res.status(503).json({ error: 'NVIDIA API key is not configured' });
    }
    const { messages, temperature, top_p, max_tokens } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return res.status(400).json({ error: 'Invalid messages payload' });
    }
    const model = 'nvidia/llama-3.1-nemotron-70b-instruct';
    const safeMaxTokens = Math.min(Math.max(Number(max_tokens) || 512, 1), 1024);

    try {
      const response = await axios.post(
        'https://integrate.api.nvidia.com/v1/chat/completions',
        {
          model,
          messages,
          temperature,
          top_p,
          max_tokens: safeMaxTokens,
          stream: false,
        },
        {
          headers: {
            Authorization: `Bearer ${NVIDIA_API_KEY}`, // Store API Key in .env
            'Content-Type': 'application/json',
          },
        }
      );

      return res.status(200).json(response.data);
    } catch (error) {
      console.error('Error communicating with NVIDIA API:', error.message);
      return res.status(500).json({ error: 'Error calling NVIDIA API' });
    }
  } else {
    // Handle non-POST requests
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
};
