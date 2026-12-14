const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const getToken = () => sessionStorage.getItem('rentease_token')

export const saveToken = (token) => {
  sessionStorage.setItem('rentease_token', token)
}

export const clearToken = () => {
  sessionStorage.removeItem('rentease_token')
}

export const apiRequest = async (endpoint, options = {}) => {
  const token = getToken()

  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      if (response.status === 401) {
        clearToken()
      }

      throw new Error(data.message || `Request failed (${response.status})`)
    }

    return data
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Unable to connect to RentEase server. Please try again.')
    }

    throw error
  }
}

export const authAPI = {
  register: (userData) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  login: (credentials) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  me: () => apiRequest('/auth/me'),
}

export const propertyAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams()

    Object.entries(params).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        query.set(key, value)
      }
    })

    const suffix = query.toString() ? `?${query.toString()}` : ''
    return apiRequest(`/properties${suffix}`)
  },

  getById: (id) => apiRequest(`/properties/${id}`),

  create: (propertyData) =>
    apiRequest('/properties', {
      method: 'POST',
      body: JSON.stringify(propertyData),
    }),

  update: (id, propertyData) =>
    apiRequest(`/properties/${id}`, {
      method: 'PUT',
      body: JSON.stringify(propertyData),
    }),

  remove: (id) =>
    apiRequest(`/properties/${id}`, {
      method: 'DELETE',
    }),

  getMyProperties: () => apiRequest('/properties/owner/my-properties'),
}
