
import { useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import '../styles/BuildLaunch.css'

function BuildLaunch() {
  const navigate = useNavigate()
  const location = useLocation()

  const [idea, setIdea] = useState('')
  const [users, setUsers] = useState('')
  const [problem, setProblem] = useState('')
  const [roadmapType, setRoadmapType] = useState('rule')

  useEffect(() => {
    const savedIdea = location.state?.idea

    if (savedIdea) {
      setIdea(savedIdea)
      setUsers(location.state?.users || '')
      setProblem(location.state?.problem || '')
    }
  }, [location.state])

  function handleGenerate(event) {
    event.preventDefault()

    const startupData = {
      idea: idea.trim(),
      users: users.trim(),
      problem: problem.trim(),
      roadmapType,
    }

    localStorage.setItem(
      'foundersflow_startup_idea',
      JSON.stringify(startupData)
    )

    navigate('/roadmap-result', { state: startupData })
  }

  return (
    <main className="build-page">
      <button className="build-back" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="build-hero">
        <span className="build-tag">STEP 3 · STARTUP EXECUTION</span>
        <h1>Build & Launch 🚀</h1>
        <p>
          Turn your startup idea into a practical, step-by-step
          execution roadmap.
        </p>
      </div>

      <form className="build-form" onSubmit={handleGenerate}>
        <h2>Tell us about your startup</h2>

        <label>What is your startup idea?</label>
        <textarea
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="Describe what you want to build..."
          minLength={10}
          required
        />

        <label>Who are your target users?</label>
        <input
          value={users}
          onChange={(e) => setUsers(e.target.value)}
          placeholder="e.g. College students, small businesses"
          required
        />

        <label>What problem will you solve?</label>
        <textarea
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          placeholder="Describe the problem..."
          required
        />

        <h3>Choose your roadmap type</h3>

        <div className="roadmap-options">
          <button
            type="button"
            className={`roadmap-option ${roadmapType === 'rule' ? 'selected' : ''}`}
            onClick={() => setRoadmapType('rule')}
          >
            <span>⚡</span>
            <strong>Quick Roadmap</strong>
            <small>Instant generation · No AI required</small>
          </button>

          <button
            type="button"
            className={`roadmap-option ${roadmapType === 'ai' ? 'selected' : ''}`}
            onClick={() => setRoadmapType('ai')}
          >
            <span>✨</span>
            <strong>AI-Powered Roadmap</strong>
            <small>Detailed and personalised recommendations</small>
          </button>
        </div>

        <button className="build-submit" type="submit">
          Generate My Roadmap →
        </button>
      </form>
    </main>
  )
}

export default BuildLaunch
