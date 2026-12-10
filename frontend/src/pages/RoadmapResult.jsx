
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { generateRuleBasedRoadmap } from '../utils/roadmapEngine'
import '../styles/RoadmapResult.css'

const STORAGE_KEY = 'foundersflow_roadmap'

function RoadmapResult() {
  const navigate = useNavigate()
  const location = useLocation()

  const [roadmap, setRoadmap] = useState([])
  const [profile, setProfile] = useState(null)
  const [expandedStage, setExpandedStage] = useState(null)

  // Load a new roadmap or restore the previously saved one.
  useEffect(() => {
    const incoming = location.state
    const saved = localStorage.getItem(STORAGE_KEY)

    if (incoming?.idea) {
      const generated = generateRuleBasedRoadmap(incoming)

      setProfile(incoming)
      setRoadmap(generated)
      setExpandedStage(generated[0]?.id || null)

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile: incoming, roadmap: generated })
      )
      return
    }

    if (saved) {
      try {
        const previous = JSON.parse(saved)

        if (previous.profile?.idea && previous.roadmap?.length) {
          setProfile(previous.profile)
          setRoadmap(previous.roadmap)

          const firstIncomplete = previous.roadmap.find(
            stage => stage.tasks.some(task => !task.completed)
          )

          setExpandedStage(firstIncomplete?.id || previous.roadmap[0].id)
          return
        }
      } catch (error) {
        console.error('Could not load saved roadmap:', error)
      }
    }

    navigate('/roadmap', { replace: true })
  }, [location.state, navigate])

  // Save progress whenever tasks change.
  useEffect(() => {
    if (profile && roadmap.length > 0) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile, roadmap })
      )
    }
  }, [profile, roadmap])

  const totalTasks = roadmap.reduce(
    (total, stage) => total + stage.tasks.length,
    0
  )

  const completedTasks = roadmap.reduce(
    (total, stage) =>
      total + stage.tasks.filter(task => task.completed).length,
    0
  )

  const progress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0

  function toggleTask(stageId, taskId) {
    setRoadmap(previous =>
      previous.map(stage =>
        stage.id === stageId
          ? {
              ...stage,
              tasks: stage.tasks.map(task =>
                task.id === taskId
                  ? { ...task, completed: !task.completed }
                  : task
              ),
            }
          : stage
      )
    )
  }

  function getStageStatus(stage) {
    const done = stage.tasks.filter(task => task.completed).length

    if (done === stage.tasks.length) return 'Completed'
    if (done > 0) return 'In Progress'
    return 'Not Started'
  }

  function getStageProgress(stage) {
    const done = stage.tasks.filter(task => task.completed).length
    return Math.round((done / stage.tasks.length) * 100)
  }

  if (!profile || roadmap.length === 0) {
    return (
      <main className="roadmap-result-page">
        <p>Preparing your startup roadmap...</p>
      </main>
    )
  }

  return (
    <main className="roadmap-result-page">

      <button
        className="result-back"
        onClick={() => navigate('/roadmap')}
      >
        ← Back to Build & Launch
      </button>

      {/* Page heading */}
      <header className="result-hero">
        <span className="result-tag">YOUR STARTUP EXECUTION PLAN</span>
        <h1>Your Startup Journey 🚀</h1>
        <p>{profile.idea}</p>

        {profile.roadmapType === 'ai' && (
          <div className="fallback-notice">
            AI roadmap integration is coming next. Your reliable
            rule-based roadmap is displayed for now.
          </div>
        )}
      </header>

      {/* Progress dashboard */}
      <section className="visual-dashboard">

        <div className="progress-chart-card">
          <div
            className="progress-donut"
            style={{
              background: `conic-gradient(#38bdf8 ${progress * 3.6}deg, #26364d 0deg)`,
            }}
          >
            <div className="donut-inner">
              <strong>{progress}%</strong>
              <span>Completed</span>
            </div>
          </div>

          <div className="chart-description">
            <h2>Overall Progress</h2>
            <p>Keep moving forward, one milestone at a time.</p>
          </div>
        </div>

        <div className="progress-stats">
          <div className="stat-card">
            <span className="stat-icon">✓</span>
            <strong>{completedTasks}/{totalTasks}</strong>
            <p>Tasks completed</p>
          </div>

          <div className="stat-card">
            <span className="stat-icon">◈</span>
            <strong>{roadmap.length}</strong>
            <p>Roadmap stages</p>
          </div>

          <div className="stat-card">
            <span className="stat-icon">⚡</span>
            <strong>
              {roadmap.filter(stage => getStageStatus(stage) === 'Completed').length}
            </strong>
            <p>Stages completed</p>
          </div>
        </div>

      </section>

      {/* Interactive flowchart */}
      <section className="journey-section">
        <div className="journey-heading">
          <div>
            <span className="result-tag">YOUR EXECUTION PATH</span>
            <h2>Startup Journey Map</h2>
            <p>Select any stage to explore its tasks and milestones.</p>
          </div>
        </div>

        <div className="journey-flow">

          {roadmap.map((stage, index) => {
            const status = getStageStatus(stage)
            const stageProgress = getStageProgress(stage)
            const isExpanded = expandedStage === stage.id

            return (
              <div className="journey-item" key={stage.id}>

                <button
                  type="button"
                  className={`journey-node ${status === 'Completed' ? 'node-completed' : ''} ${isExpanded ? 'node-active' : ''}`}
                  onClick={() =>
                    setExpandedStage(isExpanded ? null : stage.id)
                  }
                >
                  <span className="node-number">
                    {status === 'Completed' ? '✓' : index + 1}
                  </span>

                  <span className="node-content">
                    <strong>{stage.stage}</strong>
                    <small>{stage.duration}</small>
                  </span>

                  <span className={`stage-status ${status.toLowerCase().replace(' ', '-')}`}>
                    {status}
                  </span>

                  <span className="node-arrow">
                    {isExpanded ? '−' : '+'}
                  </span>
                </button>

                <div className="node-progress-track">
                  <div
                    className="node-progress-fill"
                    style={{ width: `${stageProgress}%` }}
                  />
                </div>

                {isExpanded && (
                  <div className="stage-detail-panel">
                    <div className="stage-detail-heading">
                      <div>
                        <h3>{stage.stage}</h3>
                        <p>
                          {stageProgress}% complete · {stage.duration}
                        </p>
                      </div>

                      <span className="detail-count">
                        {stage.tasks.filter(task => task.completed).length}
                        /{stage.tasks.length} tasks
                      </span>
                    </div>

                    <div className="stage-task-list">
                      {stage.tasks.map(task => (
                        <label className="roadmap-task" key={task.id}>
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() =>
                              toggleTask(stage.id, task.id)
                            }
                          />

                          <span className={task.completed ? 'task-done' : ''}>
                            {task.title}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {index !== roadmap.length - 1 && (
                  <div className="journey-connector">
                    <span>↓</span>
                  </div>
                )}

              </div>
            )
          })}

        </div>
      </section>

      {progress === 100 && (
        <div className="roadmap-finished">
          🎉 Congratulations! You have completed your startup roadmap.
        </div>
      )}

      <button
        className="new-roadmap-button"
        onClick={() => navigate('/roadmap', { state: { reset: true } })}
      >
        + Create Another Roadmap
      </button>

    </main>
  )
}

export default RoadmapResult
