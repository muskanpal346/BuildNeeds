
function FeatureCard({ number, title, description, onClick }) {
  return (
    <button className="feature-card" onClick={onClick}>
      <h3>{number}</h3>
      <h2>{title}</h2>
      <p>{description}</p>
    </button>
  )
}

export default FeatureCard
