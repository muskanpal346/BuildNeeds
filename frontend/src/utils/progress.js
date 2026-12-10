
const STORAGE_KEY = 'foundersflow_journey_progress'

export function getJourneyProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
      idea: false,
      skills: false,
      roadmap: false,
      launch: false,
    }
  } catch {
    return {
      idea: false,
      skills: false,
      roadmap: false,
      launch: false,
    }
  }
}

export function updateJourneyProgress(key, value) {
  const current = getJourneyProgress()

  const updated = {
    ...current,
    [key]: value,
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))

  // Notify other components in the same browser tab.
  window.dispatchEvent(new Event('journeyProgressUpdated'))

  return updated
}
