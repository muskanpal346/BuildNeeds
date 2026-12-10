
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

const checklist = [
  {
    category: 'Market Validation',
    icon: '🎯',
    items: [
      {
        id: 'problem',
        title: 'Problem validated',
        description: 'I have clearly identified a real problem my startup solves.',
        required: true,
      },
      {
        id: 'customers',
        title: 'Target customers identified',
        description: 'I know who my potential customers are and have spoken to some of them.',
      },
      {
        id: 'competitors',
        title: 'Competitor research completed',
        description: 'I have researched existing alternatives and understand my differentiation.',
      },
    ],
  },
  {
    category: 'Product Readiness',
    icon: '🚀',
    items: [
      {
        id: 'mvp',
        title: 'MVP scope defined',
        description: 'I have decided which core features my first version needs.',
      },
      {
        id: 'testing',
        title: 'MVP tested',
        description: 'I have tested the product and collected feedback.',
        required: true,
      },
      {
        id: 'improvements',
        title: 'Important improvements addressed',
        description: 'I have fixed major usability issues and critical bugs.',
      },
    ],
  },
  {
    category: 'Business Readiness',
    icon: '💼',
    items: [
      {
        id: 'revenue',
        title: 'Revenue model planned',
        description: 'I have considered how the startup will generate revenue.',
      },
      {
        id: 'costs',
        title: 'Basic cost estimation completed',
        description: 'I understand the expected initial and operating costs.',
      },
      {
        id: 'marketing',
        title: 'Customer acquisition strategy planned',
        description: 'I have a plan to reach my first customers.',
      },
    ],
  },
  {
    category: 'Legal & Compliance',
    icon: '🛡️',
    items: [
      {
        id: 'privacy',
        title: 'Privacy and data handling reviewed',
        description: 'I have considered how customer information will be collected and protected.',
      },
      {
        id: 'registration',
        title: 'Relevant registrations reviewed',
        description: 'I have checked which business registrations may apply.',
      },
      {
        id: 'compliance',
        title: 'Applicable compliance requirements reviewed',
        description: 'I have reviewed relevant legal and industry requirements.',
        required: true,
      },
    ],
  },
]

const STORAGE_KEY = 'foundersflow_launchready_progress'

const allTaskIds = checklist.flatMap((section) =>
  section.items.map((item) => item.id)
)

function LaunchReady() {
  const navigate = useNavigate()

  // Load previously saved checklist progress
  const [completed, setCompleted] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)

      if (!saved) return []

      const parsed = JSON.parse(saved)

      if (!Array.isArray(parsed)) return []

      return parsed.filter((id) => allTaskIds.includes(id))
    } catch {
      return []
    }
  })

  // Automatically save whenever checklist progress changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed))
    } catch (error) {
      console.error('Unable to save LaunchReady progress:', error)
    }
  }, [completed])

  const allItems = checklist.flatMap((section) => section.items)
  const totalTasks = allItems.length
  const completedTasks = completed.length
  const score = Math.round((completedTasks / totalTasks) * 100)

  const criticalItems = allItems.filter((item) => item.required)

  const criticalComplete = criticalItems.every((item) =>
    completed.includes(item.id)
  )

  let status = 'Needs Preparation'
  let statusDescription =
    'Your startup still has important groundwork to complete.'

  if (score >= 80 && criticalComplete) {
    status = 'Ready to Plan Your Launch'
    statusDescription =
      'Great progress! Your key readiness checks are complete.'
  } else if (score >= 50) {
    status = 'Getting Closer'
    statusDescription =
      'You have made progress, but some important tasks remain.'
  }

  const pendingTasks = allItems.filter(
    (item) => !completed.includes(item.id)
  )

  function toggleTask(id) {
    setCompleted((previous) =>
      previous.includes(id)
        ? previous.filter((task) => task !== id)
        : [...previous, id]
    )
  }

  function resetAssessment() {
    setCompleted([])
  }

  return (
    <main className="launchready-page">
      <div className="launchready-container">

        <button
          className="back-button"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>

        <header className="launchready-header">
          <p className="tagline">STEP 4 · LAUNCH PREPARATION</p>
          <h1>LaunchReady</h1>
          <p className="description">
            Understand how prepared your startup is before entering the market.
            Complete the checklist to assess your launch readiness.
          </p>
        </header>

        {/* READINESS SCORE */}
        <section className="launchready-score-card">
          <div>
            <p className="launchready-label">YOUR READINESS SCORE</p>
            <h2>{score}%</h2>
            <p>{completedTasks} of {totalTasks} tasks completed</p>
          </div>

          <div className="launchready-progress">
            <div
              className="launchready-progress-fill"
              style={{ width: `${score}%` }}
            />
          </div>

          <div className="launchready-status">
            <h3>{status}</h3>
            <p>{statusDescription}</p>
          </div>

          {!criticalComplete && (
            <p className="launchready-warning">
              Some essential readiness checks are still incomplete.
            </p>
          )}
        </section>

        {/* SMART COMPLIANCE NAVIGATION */}
        <section
          className="compliance-navigation-card"
          style={{
            marginTop: '30px',
            padding: '25px',
            background: 'linear-gradient(145deg, #102238, #0b1828)',
            border: '1px solid #294661',
            borderRadius: '14px',
          }}
        >
          <p style={{ color: '#69c6ff', fontSize: '12px', fontWeight: '700' }}>
            BUSINESS LEGAL & REGULATORY GUIDANCE
          </p>

          <h2 style={{ color: '#f4f7ff', margin: '12px 0' }}>
            Smart Compliance Advisor
          </h2>

          <p style={{ color: '#aebdd0', lineHeight: '1.7' }}>
            Discover the registrations, permissions and legal requirements
            that may apply to your startup.
          </p>

          <button
            onClick={() => navigate('/compliance-advisor')}
            style={{
              marginTop: '15px',
              padding: '12px 20px',
              background: '#173b5b',
              border: '1px solid #398bd2',
              borderRadius: '8px',
              color: '#69c6ff',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            Explore Compliance Requirements →
          </button>
        </section>

        {/* CHECKLIST SECTIONS */}
        <section className="launchready-checklist">
          <div className="launchready-section-heading">
            <div>
              <h2>Launch Preparation Checklist</h2>
              <p>Mark each task when you have completed it.</p>
            </div>

            <button
              className="launchready-reset"
              onClick={resetAssessment}
            >
              Reset Assessment
            </button>
          </div>

          {checklist.map((section) => {
            const sectionCompleted = section.items.filter((item) =>
              completed.includes(item.id)
            ).length

            return (
              <article
                className="launchready-category"
                key={section.category}
              >
                <div className="launchready-category-header">
                  <h3>
                    {section.icon} {section.category}
                  </h3>

                  <span>
                    {sectionCompleted}/{section.items.length} completed
                  </span>
                </div>

                {section.items.map((item) => (
                  <label
                    className="launchready-task"
                    key={item.id}
                  >
                    <input
                      type="checkbox"
                      checked={completed.includes(item.id)}
                      onChange={() => toggleTask(item.id)}
                    />

                    <span className="launchready-task-content">
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>

                      {item.required && (
                        <span className="launchready-required">
                          Essential check
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </article>
            )
          })}
        </section>

        {/* NEXT ACTIONS */}
        <section className="launchready-next">
          <h2>Your Next Actions</h2>

          {pendingTasks.length === 0 ? (
            <p>
              All checklist items are complete! Review your business,
              product and compliance decisions before launching.
            </p>
          ) : (
            <>
              <p>Focus on these incomplete tasks next:</p>

              <ul>
                {pendingTasks.slice(0, 4).map((item) => (
                  <li key={item.id}>{item.title}</li>
                ))}
              </ul>
            </>
          )}
        </section>

        <p className="launchready-disclaimer">
          This is a self-assessment tool, not a legal certification or
          guarantee of startup success. Verify applicable requirements
          with qualified professionals before launching.
        </p>

      </div>
    </main>
  )
}

export default LaunchReady
