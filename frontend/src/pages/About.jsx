import { AlertCircle, CheckCircle } from 'lucide-react'
import '../styles/Pages.css'

export default function About() {
  return (
    <div className="page about-page">
      <h1>About Primary Ciliary Dyskinesia (PCD)</h1>

      <section className="info-section">
        <h2>What is PCD?</h2>
        <div className="card">
          <p>
            Primary Ciliary Dyskinesia (PCD) is a rare genetic disorder affecting the cilia—microscopic hair-like structures that line the respiratory tract. These cilia help move mucus and catch pathogens, but in PCD, they're either absent or don't function properly.
          </p>
          <p>
            This leads to:
          </p>
          <ul>
            <li>Chronic cough</li>
            <li>Recurrent sinus infections</li>
            <li>Frequent ear infections</li>
            <li>Reduced lung clearance</li>
          </ul>
        </div>
      </section>

      <section className="info-section">
        <h2>PCD vs. Asthma: The Misdiagnosis Problem</h2>
        <div className="comparison-grid">
          <div className="card">
            <h3>  Asthma</h3>
            <ul>
              <li>Airway inflammation</li>
              <li>Responds to bronchodilators</li>
              <li>Reactive airway</li>
              <li>Often reversible</li>
            </ul>
          </div>
          <div className="card">
            <h3>  PCD</h3>
            <ul>
              <li>Ciliary dysfunction</li>
              <li>Does NOT respond to asthma drugs</li>
              <li>Structural problem</li>
              <li>Requires different treatment</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="info-section">
        <h2>Key Diagnostic Features</h2>
        <div className="features-list">
          <div className="feature-item">
            <CheckCircle className="icon-success" />
            <h3>Chronic Cough</h3>
            <p>Persistent productive cough present from early childhood</p>
          </div>
          <div className="feature-item">
            <CheckCircle className="icon-success" />
            <h3>Sinus Issues</h3>
            <p>Frequent or chronic sinus infections and nasal polyps</p>
          </div>
          <div className="feature-item">
            <CheckCircle className="icon-success" />
            <h3>Ear Problems</h3>
            <p>Recurrent ear infections with hearing loss</p>
          </div>
          <div className="feature-item">
            <CheckCircle className="icon-success" />
            <h3>Low Nitric Oxide</h3>
            <p>Nasal nitric oxide levels significantly lower than healthy individuals</p>
          </div>
        </div>
      </section>

      <section className="info-section warning">
        <h3>  Early Detection Matters</h3>
        <p>
          Early diagnosis of PCD is crucial for preventing progressive lung damage. Many PCD patients are initially misdiagnosed with asthma, delaying proper treatment. Our AI system helps identify potential PCD cases for further clinical confirmation.
        </p>
      </section>

      <section className="info-section">
        <h2>What Happens Next?</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <p>Use our symptom checker to assess your risk level</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <p>Understand the AI model's reasoning</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <p>Download a report for your doctor</p>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <p>Consult a pulmonologist for confirmation tests</p>
          </div>
        </div>
      </section>
    </div>
  )
}
