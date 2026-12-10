
const API_BASE_URL = 'http://127.0.0.1:8000'

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, options)

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Something went wrong.')
  }

  return data
}

export async function analyzeIdea(payload) {
  return request('/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

// Create a collaboration profile
export async function createProfile(payload) {
  return request('/profiles', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

// Retrieve all registered profiles
export async function getProfiles() {
  return request('/profiles')
}

// Retrieve one profile
export async function getProfile(profileId) {
  return request(`/profiles/${profileId}`)
}

export async function analyzeSkillGap(payload) {
  return request('/skill-gap', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}