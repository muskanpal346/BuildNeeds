
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createProfile,
  getProfiles,
  analyzeSkillGap,
} from '../services/api'
import '../styles/SkillHub.css'

const initialForm = {
  full_name: '',
  role: '',
  technical_skills: '',
  non_technical_skills: '',
  experience_level: 'Beginner',
  interests: '',
  availability: '',
  collaboration_goal: 'Both',
  portfolio_link: '',
}

const initialAnalysisForm = {
  idea: '',
  current_skills: '',
  experience_level: 'Beginner',
}


function createDemoResult(currentSkills) {
  const normalized = currentSkills
    .toLowerCase()
    .replace(/front[\s-]?end/g, 'frontend')
    .replace(/back[\s-]?end/g, 'backend')
    .replace(/node\.?js/g, 'nodejs')
    .replace(/javascript/g, 'javascript')
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .trim()

  // Recognise skills the user already knows.
  const known = {
    frontend: [
      'frontend',
      'frontend development',
      'react',
      'html',
      'css',
      'javascript',
      'typescript',
      'ui development',
    ],
    backend: [
      'backend',
      'backend development',
      'fastapi',
      'nodejs',
      'express',
      'django',
      'spring boot',
      'server side',
    ],
    database: [
      'database',
      'database management',
      'sql',
      'mysql',
      'postgresql',
      'mongodb',
      'sqlite',
    ],
    api: [
      'api',
      'api integration',
      'rest api',
      'rest apis',
    ],
    testing: [
      'testing',
      'software testing',
      'deployment',
      'devops',
      'ci cd',
    ],
  }

  function hasSkill(category) {
    return known[category].some(alias => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return new RegExp(`(^| )${escaped}( |$)`).test(normalized)
    })
  }

  const required = [
    {
      category: 'frontend',
      skill: 'Frontend Development',
      reason: 'Build the user interface and user experience.',
    },
    {
      category: 'backend',
      skill: 'Backend Development',
      reason: 'Handle application logic and server operations.',
    },
    {
      category: 'database',
      skill: 'Database Management',
      reason: 'Store and manage user and application data.',
    },
    {
      category: 'api',
      skill: 'API Integration',
      reason: 'Connect the frontend with backend services.',
    },
    {
      category: 'testing',
      skill: 'Testing and Deployment',
      reason: 'Make the application reliable and accessible.',
    },
  ]

  const learningResources = {
    database: {
      resource: 'SQLBolt',
      search_query: 'SQLBolt interactive SQL lessons',
      practice_project: 'Create a database for a student application.',
    },
    api: {
      resource: 'Postman Learning Center',
      search_query: 'Postman REST API testing tutorial',
      practice_project: 'Build and test a simple REST API.',
    },
    testing: {
      resource: 'Official documentation',
      search_query: 'FastAPI testing and deployment documentation',
      practice_project: 'Test and deploy a small web application.',
    },
    frontend: {
      resource: 'MDN Web Docs',
      search_query: 'MDN frontend development tutorial',
      practice_project: 'Build a responsive startup landing page.',
    },
    backend: {
      resource: 'freeCodeCamp',
      search_query: 'freeCodeCamp backend development tutorial',
      practice_project: 'Build a simple REST API.',
    },
  }

  const missing = required
    .filter(item => !hasSkill(item.category))
    .map(item => ({
      skill: item.skill,
      priority: item.category === 'database' ? 'High' : 'Medium',
      reason: `Develop ${item.skill.toLowerCase()} skills to support your startup.`,
    }))

  const learningPlan = missing.map(item => {
    const category = required.find(
      skill => skill.skill === item.skill
    ).category

    return {
      skill: item.skill,
      ...learningResources[category],
    }
  })

  return {
    required_skills: required.map(({ skill, reason }) => ({
      skill,
      reason,
    })),
    missing_skills: missing,
    learning_plan: learningPlan,
  }
}


function SkillGapAnalyzer() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('create')
  const [form, setForm] = useState(initialForm)
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [analysisForm, setAnalysisForm] = useState(initialAnalysisForm)
  const [analysis, setAnalysis] = useState(null)
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [analysisMessage, setAnalysisMessage] = useState('')
  const [analysisSource, setAnalysisSource] = useState('')

  async function loadProfiles() {
    try {
      setLoading(true)
      setError('')
      const data = await getProfiles()
      setProfiles(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfiles()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleAnalysisChange(event) {
    const { name, value } = event.target

    setAnalysisForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const result = await createProfile(form)

      setSuccess(
        `Profile created successfully! Your profile ID is ${result.id}.`,
      )
      setForm(initialForm)

      await loadProfiles()
      setActiveTab('discover')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function handleDemoPreview() {
    if (!analysisForm.idea.trim() || !analysisForm.current_skills.trim()) {
      setAnalysis(null)
      setAnalysisSource('error')
      setAnalysisMessage(
        'Please enter your startup idea and current skills first.',
      )
      return
    }

    // This is local sample data: it does not call the backend or Gemini.
    const demoResult = createDemoResult(analysisForm.current_skills)
    setAnalysis(demoResult)
    setAnalysisSource('demo')
    setAnalysisMessage(
      'Instant demo preview is ready. No AI request was made.',
    )
  }

  async function handleSkillAnalysis(event) {
    event.preventDefault()

    setAnalysisLoading(true)
    setAnalysisMessage('')
    setAnalysis(null)
    setAnalysisSource('')

    const cacheKey =
      'foundersflow_skillgap_' +
      JSON.stringify({
        idea: analysisForm.idea.trim(),
        current_skills: analysisForm.current_skills.trim(),
        experience_level: analysisForm.experience_level,
      })

    try {
      // Reuse a previous successful AI result without another AI call.
      const cachedResult = localStorage.getItem(cacheKey)

      if (cachedResult) {
        const parsedResult = JSON.parse(cachedResult)
        setAnalysis(parsedResult)
        setAnalysisSource('cached')
        setAnalysisMessage(
          'Previously generated AI analysis loaded from cache.',
        )
        return
      }

      // This is the only action that sends a request to Gemini.
      const result = await analyzeSkillGap(analysisForm)

      setAnalysis(result)
      setAnalysisSource('ai')
      setAnalysisMessage('Your live AI skill analysis is ready!')

      // Save successful AI results for future reuse.
      localStorage.setItem(cacheKey, JSON.stringify(result))
    } catch (err) {
      console.error('Live skill analysis failed:', err)
      setAnalysis(null)
      setAnalysisSource('error')
      setAnalysisMessage(
        `Live AI analysis is currently unavailable: ${err.message || 'Please try again later.'} You can use Instant Demo Preview instead.`,
      )
    } finally {
      setAnalysisLoading(false)
    }
  }

  return (
    <main className="skillhub-page">
      <div className="skillhub-container">

        <button
          className="skillhub-back"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>

        <header className="skillhub-header">
          <p className="skillhub-tagline">
            BUILDNEEDS · SKILL HUB
          </p>
          <h1>Build Together. Grow Together.</h1>
          <p>
            Share your skills, discover collaborators and find people
            who can help bring your ideas to life.
          </p>
        </header>

        <div className="skillhub-tabs">
          <button
            className={activeTab === 'create' ? 'active' : ''}
            onClick={() => {
              setActiveTab('create')
              setError('')
              setSuccess('')
            }}
          >
            Create Profile
          </button>

          <button
            className={activeTab === 'discover' ? 'active' : ''}
            onClick={() => {
              setActiveTab('discover')
              setError('')
              setSuccess('')
              loadProfiles()
            }}
          >
            Find Teammates ({profiles.length})
          </button>

          <button
            className={activeTab === 'analysis' ? 'active' : ''}
            onClick={() => {
              setActiveTab('analysis')
              setError('')
              setSuccess('')
            }}
          >
            Skill Analysis
          </button>
        </div>

        {error && (
          <div className="skillhub-message error">{error}</div>
        )}

        {success && (
          <div className="skillhub-message success">{success}</div>
        )}

        {/* CREATE PROFILE */}
        {activeTab === 'create' && (
          <section className="skillhub-panel">
            <h2>Create your collaboration profile</h2>
            <p className="panel-description">
              You don't need a startup idea to join BuildNeeds.
              Create your profile and find opportunities to collaborate.
            </p>

            <form onSubmit={handleSubmit} className="skillhub-form">

              <div className="skillhub-field">
                <label>Full name *</label>
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  maxLength={100}
                />
              </div>

              <div className="skillhub-field">
                <label>Current role *</label>
                <input
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  placeholder="e.g. Student, Developer, Designer"
                  required
                  maxLength={100}
                />
              </div>

              <div className="skillhub-field">
                <label>Technical skills</label>
                <textarea
                  name="technical_skills"
                  value={form.technical_skills}
                  onChange={handleChange}
                  placeholder="Python, Java, React, Machine Learning..."
                  rows="3"
                />
              </div>

              <div className="skillhub-field">
                <label>Non-technical skills</label>
                <textarea
                  name="non_technical_skills"
                  value={form.non_technical_skills}
                  onChange={handleChange}
                  placeholder="Communication, Leadership, Marketing..."
                  rows="3"
                />
              </div>

              <div className="skillhub-field">
                <label>Experience level *</label>
                <select
                  name="experience_level"
                  value={form.experience_level}
                  onChange={handleChange}
                  required
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Professional">Professional</option>
                </select>
              </div>

              <div className="skillhub-field">
                <label>Interests</label>
                <input
                  name="interests"
                  value={form.interests}
                  onChange={handleChange}
                  placeholder="AI, Startups, Healthcare, Education..."
                />
              </div>

              <div className="skillhub-field">
                <label>Availability</label>
                <input
                  name="availability"
                  value={form.availability}
                  onChange={handleChange}
                  placeholder="e.g. 10 hours per week"
                />
              </div>

              <div className="skillhub-field">
                <label>What are you looking for? *</label>
                <select
                  name="collaboration_goal"
                  value={form.collaboration_goal}
                  onChange={handleChange}
                >
                  <option value="Join projects">Join projects</option>
                  <option value="Recruit teammates">Recruit teammates</option>
                  <option value="Both">Both</option>
                </select>
              </div>

              <div className="skillhub-field">
                <label>Portfolio / GitHub link (optional)</label>
                <input
                  type="url"
                  name="portfolio_link"
                  value={form.portfolio_link}
                  onChange={handleChange}
                  placeholder="https://github.com/yourusername"
                />
              </div>

              <button
                type="submit"
                className="skillhub-submit"
                disabled={saving}
              >
                {saving ? 'Saving Profile...' : 'Create My Profile →'}
              </button>

            </form>
          </section>
        )}

        {/* DISCOVER PROFILES */}
        {activeTab === 'discover' && (
          <section className="skillhub-discover">
            <div className="discover-heading">
              <div>
                <h2>Discover Collaborators</h2>
                <p>Explore profiles created by BuildNeeds users.</p>
              </div>

              <button
                className="refresh-button"
                onClick={loadProfiles}
                disabled={loading}
              >
                {loading ? 'Loading...' : '↻ Refresh'}
              </button>
            </div>

            {loading ? (
              <p className="empty-state">Loading profiles...</p>
            ) : profiles.length === 0 ? (
              <div className="empty-state">
                <h3>No profiles yet</h3>
                <p>Be the first to create a collaboration profile!</p>
                <button onClick={() => setActiveTab('create')}>
                  Create Profile
                </button>
              </div>
            ) : (
              <div className="profile-grid">
                {profiles.map((profile) => (
                  <article className="profile-card" key={profile.id}>
                    <div className="profile-card-top">
                      <div className="profile-avatar">
                        {profile.full_name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3>{profile.full_name}</h3>
                        <p>{profile.role}</p>
                      </div>
                    </div>

                    <div className="profile-detail">
                      <strong>Technical skills</strong>
                      <p>{profile.technical_skills || 'Not specified'}</p>
                    </div>

                    <div className="profile-detail">
                      <strong>Other skills</strong>
                      <p>{profile.non_technical_skills || 'Not specified'}</p>
                    </div>

                    <div className="profile-detail">
                      <strong>Interests</strong>
                      <p>{profile.interests || 'Not specified'}</p>
                    </div>

                    <div className="profile-tags">
                      <span>{profile.experience_level}</span>
                      <span>{profile.collaboration_goal}</span>
                    </div>

                    <p className="profile-availability">
                      Availability: {profile.availability || 'Not specified'}
                    </p>

                    {profile.portfolio_link && (
                      <a
                        href={profile.portfolio_link}
                        target="_blank"
                        rel="noreferrer"
                        className="portfolio-link"
                      >
                        View Portfolio ↗
                      </a>
                    )}

                    <p className="profile-id">
                      Profile #{profile.id}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SKILL GAP ANALYSIS */}
        {activeTab === 'analysis' && (
          <section className="skillhub-panel">
            <h2>Discover Your Skill Gaps</h2>
            <p className="panel-description">
              Tell us what you want to build and what you already know.
              BuildNeeds will help identify the skills you need to develop.
            </p>

            <form
              onSubmit={handleSkillAnalysis}
              className="skillhub-form"
            >
              <div className="skillhub-field">
                <label>What are you planning to build? *</label>
                <textarea
                  name="idea"
                  value={analysisForm.idea}
                  onChange={handleAnalysisChange}
                  placeholder="Describe your startup idea..."
                  rows="4"
                  required
                />
              </div>

              <div className="skillhub-field">
                <label>Your current skills *</label>
                <textarea
                  name="current_skills"
                  value={analysisForm.current_skills}
                  onChange={handleAnalysisChange}
                  placeholder="Java, Python, React, SQL..."
                  rows="3"
                  required
                />
              </div>

              <div className="skillhub-field">
                <label>Your experience level</label>
                <select
                  name="experience_level"
                  value={analysisForm.experience_level}
                  onChange={handleAnalysisChange}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Professional">Professional</option>
                </select>
              </div>

              <div className="skill-analysis-actions">
                <button
                  type="button"
                  className="refresh-button"
                  onClick={handleDemoPreview}
                  disabled={analysisLoading}
                >
                  ⚡ Instant Demo Preview
                </button>

                <button
                  type="submit"
                  className="skillhub-submit"
                  disabled={analysisLoading}
                >
                  {analysisLoading
                    ? 'Analysing with AI...'
                    : '🧠 Run Live AI Analysis'}
                </button>
              </div>
            </form>

            {analysisMessage && (
              <div
                className={`skillhub-message ${
                  analysisSource === 'error' ? 'error' : 'success'
                }`}
              >
                {analysisMessage}
              </div>
            )}

            {analysis && (
              <div className="skill-analysis-results">

                <div className={`analysis-source ${analysisSource}`}>
                  {analysisSource === 'ai' && 'LIVE AI RESULT · GEMINI'}
                  {analysisSource === 'cached' && 'CACHED AI RESULT'}
                  {analysisSource === 'demo' && 'DEMO PREVIEW · SAMPLE DATA'}
                </div>

                <h2>Skills Required for Your Startup</h2>

                <div className="analysis-list">
                  {analysis.required_skills?.map((item, index) => (
                    <article className="profile-card" key={index}>
                      <h3>{item.skill}</h3>
                      <p>{item.reason}</p>
                    </article>
                  ))}
                </div>

                <h2>Your Missing Skills</h2>

                <div className="analysis-list">
                  {analysis.missing_skills?.length ? (
                    analysis.missing_skills.map((item, index) => (
                      <article className="profile-card" key={index}>
                        <div className="profile-card-top">
                          <h3>{item.skill}</h3>
                          <span className="profile-tags">
                            {item.priority} Priority
                          </span>
                        </div>
                        <p>{item.reason}</p>
                      </article>
                    ))
                  ) : (
                    <p>No missing skills identified in this result.</p>
                  )}
                </div>

                <h2>Recommended Learning Plan</h2>

                <div className="analysis-list">
                  {analysis.learning_plan?.map((item, index) => (
                    <article className="profile-card" key={index}>
                      <h3>{item.skill}</h3>
                      <p>
                        <strong>Resource:</strong> {item.resource}
                      </p>
                      <p>
                        <strong>Search for:</strong> {item.search_query}
                      </p>
                      <p>
                        <strong>Practice project:</strong> {item.practice_project}
                      </p>
                      <a
                        className="portfolio-link"
                        href={`https://www.google.com/search?q=${encodeURIComponent(item.search_query)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Find Learning Resources ↗
                      </a>
                    </article>
                  ))}
                </div>

                {analysisSource === 'demo' && (
                  <p className="panel-description">
                    These are illustrative sample results for demonstrating the interface.
                    Run Live AI Analysis to request a result based on your actual inputs.
                  </p>
                )}
              </div>
            )}
          </section>
        )}

      </div>
    </main>
  )
}

export default SkillGapAnalyzer
