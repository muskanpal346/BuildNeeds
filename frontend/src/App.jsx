
import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'

import Home from './pages/Home'
import IdeaAnalyzer from './pages/IdeaAnalyzer'
import SkillGapAnalyzer from './pages/SkillGapAnalyzer'
import BuildLaunch from './pages/BuildLaunch'
import LaunchReady from './pages/LaunchReady'
import SmartComplianceAdvisor from './pages/SmartComplianceAdvisor'
import RoadmapResult from './pages/RoadmapResult'

import './App.css'

function App() {

  useEffect(() => {
    document.title = 'BuildNeeds | Build Your Startup'
  }, [])

  return (
    <BrowserRouter>
      <div className="app">

        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/idea-analyzer"
            element={<IdeaAnalyzer />}
          />

          <Route
            path="/skill-gap"
            element={<SkillGapAnalyzer />}
          />

          <Route
            path="/roadmap"
            element={<BuildLaunch />}
          />

          <Route
            path="/launch-ready"
            element={<LaunchReady />}
          />

          <Route
            path="/compliance-advisor"
            element={<SmartComplianceAdvisor />}
          />

          <Route
            path="/roadmap-result"
            element={<RoadmapResult />}
          />

        </Routes>

      </div>
    </BrowserRouter>
  )
}

export default App
