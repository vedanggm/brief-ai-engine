export const handler = async (event, context) => {
  // CORS headers for local testing (Netlify handles this in prod usually, but good to have)
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
  if (!NVIDIA_API_KEY) {
    console.error('Missing NVIDIA_API_KEY environment variable');
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Server Configuration Error: Missing API Key' }) };
  }

  const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

  try {
    const payload = JSON.parse(event.body);

    const response = await fetch(NVIDIA_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.text();

    return {
      statusCode: response.status,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: data
    };
  } catch (err) {
    console.error('[Netlify Function Error]:', err.message);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
