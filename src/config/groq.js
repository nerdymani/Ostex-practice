const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'
const DEFAULT_KEY = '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'

export function getApiKey() {
  return localStorage.getItem('groq_api_key') || DEFAULT_KEY
}

export function setApiKey(key) {
  if (key) localStorage.setItem('groq_api_key', key)
  else localStorage.removeItem('groq_api_key')
}

export async function callGroq(systemPrompt, userMessage) {
  const key = getApiKey()
  if (!key) throw new Error('NO_API_KEY')

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.2,
      max_tokens: 3000,
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const msg = err?.error?.message || `HTTP ${res.status}`
    if (res.status === 401) throw new Error('INVALID_API_KEY')
    throw new Error(msg)
  }

  const data = await res.json()
  const content = data.choices[0].message.content

  return parseJSON(content)
}

export async function testConnection() {
  const key = getApiKey()
  if (!key) throw new Error('NO_API_KEY')

  const start = Date.now()
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: 'Reply with the single word: OK' }],
      max_tokens: 10,
    }),
  })

  if (!res.ok) throw new Error('INVALID_API_KEY')
  const latency = Date.now() - start
  return { latency, model: MODEL }
}

function parseJSON(text) {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('PARSE_ERROR')
  try {
    return JSON.parse(text.substring(start, end + 1))
  } catch {
    throw new Error('PARSE_ERROR')
  }
}
