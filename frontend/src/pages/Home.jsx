
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import FeatureCard from '../components/FeatureCard'
import '../styles/Home.css'

const STORAGE_KEY = 'foundersflow_launchready_progress'

const progressSections = [
  {
    title: 'Market Validation',
    tasks: ['problem', 'customers', 'competitors'],
  },
  {
    title: 'Product Readiness',
    tasks: ['mvp', 'testing', 'improvements'],
  },
  {
    title: 'Business Readiness',
    tasks: ['revenue', 'costs', 'marketing'],
  },
  {
    title: 'Legal & Compliance',
    tasks: ['privacy', 'registration', 'compliance'],
  },
]

function getSavedProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : []

    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function Home() {
  const navigate = useNavigate()

  const [completed, setCompleted] = useState(getSavedProgress)

  useEffect(() => {
    function updateProgress() {
      setCompleted(getSavedProgress())
    }

    window.addEventListener('storage', updateProgress)

    return () => {
      window.removeEventListener('storage', updateProgress)
    }
  }, [])

  const totalTasks = 12
  const completedTasks = completed.length
  const score = Math.round((completedTasks / totalTasks) * 100)

  const features = [
    {
      number: '01',
      title: 'Validate Ideas',
      description: 'Understand your problem, users, and assumptions.',
      path: '/idea-analyzer',
    },
    {
      number: '02',
      title: 'Find Your Gaps',
      description: 'Discover which skills you need to develop.',
      path: '/skill-gap',
    },
    {
      number: '03',
      title: 'Build & Launch',
      description: 'Follow your roadmap and track your progress.',
      path: '/roadmap',
    },
    {
      number: '04',
      title: 'LaunchReady',
      description: 'Prepare your startup for launch.',
      path: '/launch-ready',
    },
  ]

  return (
    <main className="hero">

      <p className="tagline">
        BUILT FOR FOUNDERS. DESIGNED FOR GROWTH.
      </p>

      <h1>
        Turn your ideas into
        <span> real startups.</span>
      </h1>

      <p className="description">
        Welcome to BuildNeeds — your startup-building companion.
        Validate your idea, discover the skills you need,
        build your roadmap, and move closer to launching
        your startup — all in one place.
      </p>

      <button
        className="primary-button"
        onClick={() => navigate('/idea-analyzer')}
      >
        Start Your Journey →
      </button>

      {/* STARTUP PROGRESS TRACKER */}
      <section className="home-progress-card">

        <div className="home-progress-header">
          <div>
            <p className="home-progress-label">
              YOUR STARTUP PROGRESS
            </p>

            <h2>Launch Readiness Overview</h2>

            <p>
              Track your completed launch preparation tasks.
            </p>
          </div>

          <div className="home-progress-score">
            <strong>{score}%</strong>
            <span>Completed</span>
          </div>
        </div>

        <div className="home-progress-bar">
          <div
            className="home-progress-fill"
            style={{ width: `${score}%` }}
          />
        </div>

        <div className="home-progress-count">
          <span>
            {completedTasks} of {totalTasks} tasks completed
          </span>

          <span>
            {totalTasks - completedTasks} remaining
          </span>
        </div>

        <div className="home-progress-categories">

          {progressSections.map((section) => {
            const sectionCompleted = section.tasks.filter((task) =>
              completed.includes(task)
            ).length

            const isComplete =
              sectionCompleted === section.tasks.length

            return (
              <div
                className="home-progress-category"
                key={section.title}
              >
                <div className="home-category-top">

                  <span className="home-category-name">
                    {section.title}
                  </span>

                  <span
                    className={
                      isComplete
                        ? 'home-category-done'
                        : 'home-category-count'
                    }
                  >
                    {isComplete
                      ? '✓ Complete'
                      : `${sectionCompleted}/3`}
                  </span>

                </div>

                <div className="home-category-bar">
                  <div
                    style={{
                      width: `${(sectionCompleted / 3) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )
          })}

        </div>

        <div className="home-progress-footer">

          <div>
            <strong>
              {score === 100
                ? 'All checklist tasks completed!'
                : score === 0
                  ? 'Your launch journey starts here.'
                  : 'Keep moving towards your launch!'}
            </strong>

            <p>
              Your progress updates automatically from LaunchReady.
            </p>
          </div>

          <button
            className="home-progress-button"
            onClick={() => navigate('/launch-ready')}
          >
            {score === 0
              ? 'Get Started'
              : 'Continue Assessment'} →
          </button>

        </div>

      </section>

      {/* FEATURE CARDS */}
      <div className="features">

        {features.map((feature) => (
          <FeatureCard
            key={feature.number}
            {...feature}
            onClick={() => navigate(feature.path)}
          />
        ))}

      </div>

    </main>
  )
}

export default Home
