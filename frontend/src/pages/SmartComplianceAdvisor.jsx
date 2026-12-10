
import { useState } from 'react'
import '../styles/ComplianceAdvisor.css'
import { generateComplianceRecommendations } from '../utils/complianceRules'

const STORAGE_KEY = 'foundersflow_compliance_profile'

const initialProfile = {
  country: 'India',
  state: '',
  category: '',
  structure: '',
  stage: '',
  salesModel: '',
  turnover: '',
  supplyType: '',
  interStateSales: 'unsure',
  ecommerceSales: 'unsure',
  personalData: 'unsure',
  employees: 'unsure',
  premises: 'unsure',
  foodBusiness: 'unsure',
  importsExports: 'unsure',
  brand: 'unsure',
  invention: 'unsure',
}

function loadProfile() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved
      ? { ...initialProfile, ...JSON.parse(saved) }
      : initialProfile
  } catch {
    return initialProfile
  }
}

function SmartComplianceAdvisor() {
  const [profile, setProfile] = useState(loadProfile)
  const [saved, setSaved] = useState(false)
  const [recommendations, setRecommendations] = useState([])

  function handleChange(event) {
    const { name, value } = event.target

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))

    setSaved(false)
  }

  function handleSubmit(event) {
    event.preventDefault()

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))

      const results = generateComplianceRecommendations(profile)

      setRecommendations(results)
      setSaved(true)
    } catch (error) {
      console.error('Unable to generate compliance recommendations:', error)
      setSaved(false)
    }
  }

  const questions = [
    {
      name: 'personalData',
      title: 'Will your business collect personal information from customers?',
      description: 'For example, names, email addresses or phone numbers.',
    },
    {
      name: 'employees',
      title: 'Will your business employ staff or workers?',
      description: 'Include full-time, part-time or other workers.',
    },
    {
      name: 'premises',
      title: 'Will your business operate from a physical office, shop or facility?',
      description: 'Include commercial offices, shops and production facilities.',
    },
    {
      name: 'foodBusiness',
      title: 'Will your business prepare, manufacture, store or sell food?',
      description: 'Include food processing, packaging and distribution.',
    },
    {
      name: 'importsExports',
      title: 'Will your business import or export goods?',
      description: 'Include international trade activities.',
    },
    {
      name: 'brand',
      title: 'Do you have a business name, logo or brand you want to protect?',
      description: 'Think about your startup identity and product names.',
    },
    {
      name: 'invention',
      title: 'Does your startup involve a potentially new technical invention?',
      description: 'For example, a new technical process or product.',
    },
  ]

  return (
    <main className="compliance-advisor">

      {/* PAGE HEADER */}
      <header className="compliance-header">
        <div className="compliance-header-content">
          <span className="compliance-label">
            BUILDNEEDS / BUSINESS TOOLKIT
          </span>

          <h1>Smart Compliance Advisor</h1>

          <p>
            Understand the registrations, licences and legal requirements
            that may apply to your startup. Build your compliance roadmap
            with guidance based on your business profile.
          </p>

          <div className="compliance-header-note">
            <span>✦</span>
            Personalized preliminary business guidance
          </div>
        </div>

        <div className="compliance-header-icon">
          <span>⚖</span>
          <small>LEGAL READINESS</small>
        </div>
      </header>

      <div className="compliance-intro">
        <div>
          <h2>Let's understand your business</h2>
          <p>
            Complete the sections below to discover relevant compliance
            requirements.
          </p>
        </div>

        <span className="compliance-time">
          <span>◷</span> About 3–5 minutes
        </span>
      </div>

      <form onSubmit={handleSubmit}>

        {/* SECTION 1 */}
        <section className="compliance-form-section">

          <div className="compliance-section-heading">
            <span className="compliance-section-number">01</span>
            <div>
              <h3>Business Information</h3>
              <p>Tell us about your startup and its current stage.</p>
            </div>
          </div>

          <div className="compliance-form-grid">

            <label>
              Country
              <input
                name="country"
                value={profile.country}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              State / Union Territory
              <input
                name="state"
                value={profile.state}
                onChange={handleChange}
                placeholder="e.g. Madhya Pradesh"
                required
              />
            </label>

            <label>
              Business Category
              <select name="category" value={profile.category} onChange={handleChange} required>
                <option value="">Select category</option>
                <option value="software">Software / IT</option>
                <option value="food">Food & Beverage</option>
                <option value="healthcare">Healthcare</option>
                <option value="education">Education</option>
                <option value="ecommerce">E-commerce / Retail</option>
                <option value="manufacturing">Manufacturing</option>
                <option value="fintech">Finance / Fintech</option>
                <option value="professional">Professional Services</option>
                <option value="agriculture">Agriculture</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label>
              Business Structure
              <select name="structure" value={profile.structure} onChange={handleChange} required>
                <option value="">Select structure</option>
                <option value="not_registered">Not registered yet</option>
                <option value="proprietorship">Sole Proprietorship</option>
                <option value="partnership">Partnership</option>
                <option value="llp">Limited Liability Partnership (LLP)</option>
                <option value="private_limited">Private Limited Company</option>
                <option value="opc">One Person Company (OPC)</option>
                <option value="cooperative">Cooperative Society</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label>
              Startup Stage
              <select name="stage" value={profile.stage} onChange={handleChange} required>
                <option value="">Select stage</option>
                <option value="idea">Idea Stage</option>
                <option value="prototype">Prototype / MVP</option>
                <option value="pre_revenue">Pre-revenue</option>
                <option value="operating">Currently Operating</option>
                <option value="scaling">Scaling</option>
              </select>
            </label>

            <label>
              Sales Model
              <select name="salesModel" value={profile.salesModel} onChange={handleChange} required>
                <option value="">Select sales model</option>
                <option value="b2b">B2B</option>
                <option value="b2c">B2C</option>
                <option value="d2c">Direct to Consumer (D2C)</option>
                <option value="saas">SaaS / Subscription</option>
                <option value="marketplace">Marketplace</option>
                <option value="offline">Offline Sales</option>
                <option value="mixed">Mixed Model</option>
                <option value="undecided">Not Decided</option>
              </select>
            </label>

            <label>
              Annual Turnover (INR)
              <select name="turnover" value={profile.turnover} onChange={handleChange} required>
                <option value="">Select turnover range</option>
                <option value="pre_revenue">Pre-revenue / No sales</option>
                <option value="below_20l">Below ₹20 lakh</option>
                <option value="20l_40l">₹20 lakh – ₹40 lakh</option>
                <option value="40l_1_5cr">₹40 lakh – ₹1.5 crore</option>
                <option value="1_5cr_5cr">₹1.5 crore – ₹5 crore</option>
                <option value="above_5cr">Above ₹5 crore</option>
                <option value="unsure">Not sure</option>
              </select>
            </label>

          </div>
        </section>

        {/* SECTION 2 - GST */}
        <section className="compliance-form-section">

          <div className="compliance-section-heading">
            <span className="compliance-section-number">02</span>
            <div>
              <h3>Sales & GST Information</h3>
              <p>Understand how your business sells products or services.</p>
            </div>
          </div>

          <div className="compliance-form-grid">

            <label>
              What does your business sell?
              <select name="supplyType" value={profile.supplyType} onChange={handleChange} required>
                <option value="">Select supply type</option>
                <option value="goods">Goods</option>
                <option value="services">Services</option>
                <option value="both">Both goods and services</option>
                <option value="undecided">Not decided</option>
              </select>
              <small>For example, physical products or software services.</small>
            </label>

            <label>
              Do you sell to customers in other Indian states?
              <select name="interStateSales" value={profile.interStateSales} onChange={handleChange} required>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="unsure">Not sure</option>
              </select>
              <small>This helps assess interstate supply considerations.</small>
            </label>

            <label className="compliance-full-width">
              Do you sell through an e-commerce platform?
              <select name="ecommerceSales" value={profile.ecommerceSales} onChange={handleChange} required>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="unsure">Not sure</option>
              </select>
              <small>For example, Amazon, Flipkart or another online marketplace.</small>
            </label>

          </div>
        </section>

        {/* SECTION 3 */}
        <section className="compliance-form-section">

          <div className="compliance-section-heading">
            <span className="compliance-section-number">03</span>
            <div>
              <h3>Business Activities</h3>
              <p>These answers help identify activity-specific requirements.</p>
            </div>
          </div>

          <div className="compliance-question-list">

            {questions.map((question) => (
              <div className="compliance-question" key={question.name}>
                <div className="compliance-question-text">
                  <strong>{question.title}</strong>
                  <small>{question.description}</small>
                </div>

                <select
                  name={question.name}
                  value={profile[question.name]}
                  onChange={handleChange}
                  required
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                  <option value="unsure">Not sure</option>
                </select>
              </div>
            ))}

          </div>
        </section>

        {/* SUBMIT */}
        <div className="compliance-submit-area">
          <div>
            <h3>Ready to review your requirements?</h3>
            <p>Your answers will be saved in this browser.</p>
          </div>

          <button type="submit" className="compliance-save-button">
            Generate Recommendations →
          </button>
        </div>

        {saved && (
          <div className="compliance-saved-message">
            ✓ Business profile saved and recommendations generated successfully!
          </div>
        )}

      </form>

      {/* RESULTS */}
      {recommendations.length > 0 && (
        <section className="compliance-results">

          <div className="compliance-results-heading">
            <span className="compliance-label">YOUR BUSINESS REPORT</span>
            <h2>Compliance Recommendations</h2>
            <p>
              Review the following requirements based on your submitted profile.
              Check the official sources before taking action.
            </p>
          </div>

          <div className="compliance-results-grid">
            {recommendations.map((item) => (
              <article className="compliance-result-card" key={item.id}>

                <div className="compliance-result-top">
                  <h3>{item.title}</h3>

                  <span className={`compliance-badge ${item.classification.toLowerCase()}`}>
                    {item.classification}
                  </span>
                </div>

                <div className="compliance-result-detail">
                  <strong>Why it matters</strong>
                  <p>{item.reason}</p>
                </div>

                <div className="compliance-result-detail">
                  <strong>When it applies</strong>
                  <p>{item.whenApplies}</p>
                </div>

                <div className="compliance-result-detail">
                  <strong>Recommended next step</strong>
                  <p>{item.nextStep}</p>
                </div>

                <div className="compliance-documents">
                  <strong>Documents to consider</strong>
                  <ul>
                    {item.documents.map((document) => (
                      <li key={document}>{document}</li>
                    ))}
                  </ul>
                </div>

                <a
                  href={item.officialSource}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="compliance-source-link"
                >
                  Visit official source ↗
                </a>

                <p className="compliance-reviewed">
                  Last reviewed: {item.reviewedOn}
                </p>

              </article>
            ))}
          </div>
        </section>
      )}

      <div className="compliance-disclaimer">
        <strong>Important notice</strong>
        <p>
          BuildNeeds provides preliminary informational guidance, not legal
          or tax advice. Applicability depends on your actual business
          activities and current laws. Verify requirements with the relevant
          government authority or a qualified professional.
        </p>
      </div>

    </main>
  )
}

export default SmartComplianceAdvisor
