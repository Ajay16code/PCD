import { useState } from 'react'
import { TrendingUp, AlertCircle } from 'lucide-react'
import '../styles/Pages.css'

export default function Insights() {
  const [selectedFeature, setSelectedFeature] = useState(null)

  const features = [
    {
      name: 'Chronic Cough',
      importance: 0.28,
      description: 'Strong indicator of PCD. Persistent cough from early childhood is a hallmark symptom.',
      impact: 'high'
    },
    {
      name: 'Nitric Oxide Level',
      importance: 0.24,
      description: 'Critical biomarker. Low nasal nitric oxide (<25 ppb) is highly suggestive of PCD.',
      impact: 'high'
    },
    {
      name: 'Sinus Infection History',
      importance: 0.22,
      description: 'Frequent sinus infections indicate impaired mucus clearance in upper airways.',
      impact: 'medium'
    },
    {
      name: 'Ear Infection History',
      importance: 0.15,
      description: 'Recurrent otitis media suggests dysfunction of Eustachian tube cilia.',
      impact: 'medium'
    },
    {
      name: 'Asthma Response',
      importance: 0.11,
      description: 'Poor response to asthma medications helps differentiate PCD from asthma.',
      impact: 'low'
    }
  ]

  const examplePredictions = [
    {
      scenario: 'High PCD Risk',
      symptoms: {
        cough: '✓ Yes',
        sinus_infection: '✓ Yes',
        ear_infection: '✓ Yes',
        asthma_response: '✗ No',
        nitric_oxide: '0.05 ppb'
      },
      probability: '94%',
      explanation: 'Multiple classic PCD symptoms with very low nitric oxide level.'
    },
    {
      scenario: 'Low PCD Risk',
      symptoms: {
        cough: '✗ No',
        sinus_infection: '✗ No',
        ear_infection: '✗ No',
        asthma_response: '✓ Yes',
        nitric_oxide: '0.80 ppb'
      },
      probability: '15%',
      explanation: 'Above is likely to be asthma or other common respiratory condition, not PCD.'
    }
  ]

  return (
    <div className="page insights-page">
      <h1>AI Model Insights & Explainability</h1>
      <p className="subtitle">Understand how our AI makes predictions</p>

      <section className="insights-section">
        <h2>Feature Importance</h2>
        <p>These features have the strongest influence on PCD prediction:</p>
        
        <div className="importance-list">
          {features.map((feature, idx) => (
            <div 
              key={idx} 
              className={`importance-item ${selectedFeature === idx ? 'active' : ''}`}
              onClick={() => setSelectedFeature(selectedFeature === idx ? null : idx)}
            >
              <div className="importance-header">
                <h3>{feature.name}</h3>
                <span className={`importance-bar importance-${feature.impact}`}>
                  <div style={{ width: `${feature.importance * 100}%` }} />
                </span>
                <span className="importance-percent">{(feature.importance * 100).toFixed(0)}%</span>
              </div>
              {selectedFeature === idx && (
                <div className="importance-details">
                  <p>{feature.description}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="insights-section">
        <h2>How The Model Works</h2>
        <div className="model-explanation card">
          <h3>Algorithm: Random Forest Classifier</h3>
          <p>
            Our system uses an ensemble of decision trees trained on clinical data to identify patterns associated with PCD. The model combines multiple weak classifiers to make robust predictions.
          </p>
          <ul>
            <li><strong>Training Data:</strong> Clinical symptoms from PCD and non-PCD patients</li>
            <li><strong>Features:</strong> Binary symptoms + continuous nitric oxide measurement</li>
            <li><strong>Output:</strong> Probability score (0-1) indicating PCD likelihood</li>
            <li><strong>Interpretation:</strong> Higher score = higher PCD probability</li>
          </ul>
        </div>
      </section>

      <section className="insights-section">
        <h2>Example Predictions</h2>
        <div className="predictions-grid">
          {examplePredictions.map((example, idx) => (
            <div key={idx} className={`prediction-card prediction-${example.probability > '50%' ? 'high' : 'low'}`}>
              <h3>{example.scenario}</h3>
              <div className="symptoms-display">
                <div><strong>Symptoms:</strong></div>
                {Object.entries(example.symptoms).map(([key, value]) => (
                  <p key={key}>{key.replace(/_/g, ' ')}: {value}</p>
                ))}
              </div>
              <div className="prediction-result">
                <span className="label">Estimated Probability:</span>
                <span className="probability">{example.probability}</span>
              </div>
              <p className="explanation">{example.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="insights-section warning">
        <h3>  Important Disclaimer</h3>
        <p>
          This AI system is designed to support clinical decision-making, not replace professional medical diagnosis. The predictions are based on statistical patterns and should always be confirmed by qualified healthcare professionals using comprehensive clinical evaluation and diagnostic tests such as:
        </p>
        <ul>
          <li>High-speed video microscopy (HSVM) analysis</li>
          <li>Immunofluorescence testing</li>
          <li>Genetic testing</li>
          <li>Nasal/exhaled nitric oxide measurement</li>
        </ul>
      </section>

      <section className="insights-section">
        <h2>Next Steps</h2>
        <div className="next-steps">
          <div className="step-card">
            <div className="step-icon">1</div>
            <h3>Complete Assessment</h3>
            <p>Fill out the symptom checker for personalized analysis</p>
          </div>
          <div className="step-card">
            <div className="step-icon">2</div>
            <h3>Review Results</h3>
            <p>Understand your risk level and model reasoning</p>
          </div>
          <div className="step-card">
            <div className="step-icon">3</div>
            <h3>Download Report</h3>
            <p>Share findings with your healthcare provider</p>
          </div>
          <div className="step-card">
            <div className="step-icon">4</div>
            <h3>Seek Professional Help</h3>
            <p>Consult pulmonologist for definitive diagnosis</p>
          </div>
        </div>
      </section>
    </div>
  )
}
