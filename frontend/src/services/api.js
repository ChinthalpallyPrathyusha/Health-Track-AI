const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'

export class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  }

  let response
  try {
    response = await fetch(url, config)
  } catch {
    throw new ApiError(
      'Unable to connect to the HealthTrack AI server. Please ensure the backend is running.',
      0
    )
  }

  let data = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      data = await response.json()
    } catch {
      throw new ApiError('Received an invalid response from the server.', response.status)
    }
  } else {
    throw new ApiError('Received an unexpected non-JSON response from the server.', response.status)
  }

  if (!response.ok) {
    const message =
      (data && data.error) || 'Unable to complete the request at this time.'
    throw new ApiError(message, response.status, data)
  }

  return data
}

export const api = {
  checkHealth: () => request('/health'),
  getSymptoms: () => request('/symptoms'),
  getModelInfo: () => request('/model-info'),
  predictSymptoms: (symptoms, notes = '') =>
    request('/predict', {
      method: 'POST',
      body: JSON.stringify({ symptoms, notes }),
    }),
  saveResult: (payload) =>
    request('/save-result', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getHistory: () => request('/history'),
  getHistoryItem: (id) => request(`/history/${id}`),
  deleteHistoryItem: (id) =>
    request(`/history/${id}`, {
      method: 'DELETE',
    }),
}
