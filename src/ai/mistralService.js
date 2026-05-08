/* ========================================
   Mistral AI Service
   Hugging Face Inference API
   ======================================== */

const HF_MODEL_URL =
  'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2';

/**
 * Call Mistral via Hugging Face Inference API
 */
export async function askAI(prompt) {
  const token = import.meta.env.VITE_AI_TOKEN;

  if (!token || token === 'your_huggingface_token_here') {
    throw new Error('AI_TOKEN_MISSING');
  }

  const response = await fetch(HF_MODEL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: 300,
        temperature: 0.3,
        top_p: 0.9,
        return_full_text: false,
      },
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 503) {
      throw new Error('MODEL_LOADING');
    }
    throw new Error(errorData.error || `API error: ${response.status}`);
  }

  const data = await response.json();

  if (Array.isArray(data) && data[0]?.generated_text) {
    return cleanResponse(data[0].generated_text);
  }

  throw new Error('Unexpected API response format');
}

/**
 * Clean up model response
 */
function cleanResponse(text) {
  // Remove any system prompt leakage
  let cleaned = text.trim();

  // Remove repeated prompt artifacts
  const instEnd = cleaned.lastIndexOf('[/INST]');
  if (instEnd !== -1) {
    cleaned = cleaned.substring(instEnd + 7).trim();
  }

  // Remove </s> tokens
  cleaned = cleaned.replace(/<\/s>/g, '').trim();

  return cleaned || 'I couldn\'t generate a response. Please try again.';
}
