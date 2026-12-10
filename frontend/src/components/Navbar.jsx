
import { useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()

  return (
    <nav className="navbar">
      <h2 onClick={() => navigate('/')}>
        BuildNeeds<span>.</span>
      </h2>

      <button
        className="nav-button"
        onClick={() => navigate('/idea-analyzer')}
      >
        Get Started
      </button>
    </nav>
  )
}

export default Navbar
