import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { analyzeIdea } from '../services/api'
import '../styles/Analyzer.css'

function IdeaAnalyzer() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [idea, setIdea] = useState('')
  const [users, setUsers] = useState('')
  const [problem, setProblem] = useState('')
  const [result, setResult] = useState(null)

  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const data = await analyzeIdea({
        idea: idea.trim(),
        users: users.trim(),
        problem: problem.trim(),
      })

      setResult(data)
    } catch (err) {
      setError(err.message || 'Could not connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="form-page">
      <button
        className="back-button"
        onClick={() => navigate('/')}
      >
        ← Back to Home
      </button>

      {!result ? (
        <>
          <p className="tagline">STEP 1 · IDEA VALIDATION</p>

          <h1>Let's understand your idea.</h1>

          <p className="description">
            Tell us what you want to build, who it helps,
            and which problem it solves.
          </p>

          <form className="idea-form" onSubmit={handleSubmit}>
            <label htmlFor="idea">What is your startup idea?</label>

            <textarea
              id="idea"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Describe your idea in a few sentences..."
              minLength={10}
              required
            />

            <label htmlFor="users">Who are your target users?</label>

            <input
              id="users"
              value={users}
              onChange={(e) => setUsers(e.target.value)}
              placeholder="e.g. college students, small businesses"
              required
            />

            <label htmlFor="problem">What problem will it solve?</label>

            <textarea
              id="problem"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Describe the problem your users face..."
              required
            />

            <button
              className="primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Analyzing...' : 'Review My Idea →'}
            </button>
          </form>

          {error && <p role="alert">{error}</p>}
        </>
      ) : (
        <section className="result-card">
          <p className="tagline">YOUR IDEA ANALYSIS</p>
          <h1>Analysis complete!</h1>

          <h2>Idea completeness score</h2>
          <p className="score">{result.score}%</p>

          <p>
            This score measures how completely you described
            your idea, audience, and problem. It is not a
            prediction of business success.
          </p>

          <h3>Startup idea</h3>
          <p>{result.idea}</p>

          <h3>Target users</h3>
          <p>{result.users}</p>

          <h3>Problem to solve</h3>
          <p>{result.problem}</p>

          <h3>Potential strengths</h3>
          <ul>
            {result.strengths.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Risks and gaps</h3>
          <ul>
            {result.risks.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Recommended next steps</h3>
          <ol>
            {result.next_steps.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ol>

          <h3>MVP suggestions</h3>
          <ul>
            {result.mvp_suggestions?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>


          <button
            className="primary-button"
            onClick={() =>
              navigate('/roadmap', {
                state: {
                  idea: result.idea || idea,
                  users: result.users || users,
                  problem: result.problem || problem,
                },
              })
            }
          >
            Create My Startup Roadmap →
          </button>


          <button
            className="primary-button"
            onClick={() => setResult(null)}
          >
            Analyze Another Idea
          </button>
        </section>
      )}
    </main>
  )
}

export default IdeaAnalyzer
