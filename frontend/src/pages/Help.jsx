import { useState } from 'react'
import { ChevronDown, Mail, Phone } from 'lucide-react'
import '../styles/Pages.css'

export default function Help() {
  const [openFAQ, setOpenFAQ] = useState(null)

  const faqs = [
    {
      question: 'What is this system designed to do?',
      answer: 'This AI-based system helps identify potential cases of Primary Ciliary Dyskinesia (PCD) by analyzing symptoms and clinical features. It is designed as a decision support tool to help patients and healthcare providers identify cases that warrant further clinical investigation.'
    },
    {
      question: 'How accurate is the AI prediction?',
      answer: 'Our Random Forest model achieves high accuracy on test data, but like all AI systems, it has limitations. The accuracy depends on the quality and completeness of input data. Always seek professional medical evaluation for final diagnosis.'
    },
    {
      question: 'Can this replace a doctor\'s diagnosis?',
      answer: 'No. This tool is meant to support clinical decision-making, not replace professional medical diagnosis. Final diagnosis of PCD requires comprehensive clinical evaluation including specialized tests.'
    },
    {
      question: 'What is Nitric Oxide and why is it important?',
      answer: 'Nitric Oxide (NO) is a gas produced by respiratory epithelial cells. In healthy individuals, nasal nitric oxide levels are typically 200+ ppb. In PCD patients, these levels are significantly lower (<25 ppb), making it a key diagnostic marker.'
    },
    {
      question: 'How is PCD different from asthma?',
      answer: 'PCD is a genetic condition affecting ciliary function (structural problem), while asthma is an inflammatory airway condition (functional problem). PCD patients typically do not respond to asthma medications, which is a key differentiator.'
    },
    {
      question: 'What should I do if I get a high-risk result?',
      answer: 'If you receive a high-risk assessment, consult with a pulmonologist or respiratory specialist. They can perform confirmatory diagnostic tests including nasal nitric oxide measurement, high-speed video microscopy, and genetic testing.'
    },
    {
      question: 'Is my personal data safe?',
      answer: 'This system does not store personal patient data. All assessments are processed locally in your browser. For additional privacy guarantees, please refer to our privacy policy.'
    },
    {
      question: 'Can children be assessed?',
      answer: 'Yes, PCD can occur in children. Children typically present with chronic wet cough from early childhood. If you suspect PCD in a child, consult a pediatric pulmonologist.'
    },
    {
      question: 'What diagnostic tests confirm PCD?',
      answer: 'Diagnostic tests include: (1) Nasal Nitric Oxide (nNO) testing, (2) High-Speed Video Microscopy (HSVM), (3) Immunofluorescence staining, and (4) Genetic testing for ciliary gene mutations.'
    },
    {
      question: 'How often can I take the assessment?',
      answer: 'You can take the assessment as many times as you wish. However, clinical decisions should be based on comprehensive professional evaluation rather than repeated AI assessments.'
    }
  ]

  const toggleFAQ = (index) => {
    setOpenFAQ(openFAQ === index ? null : index)
  }

  return (
    <div className="page help-page">
      <h1>Help & Support</h1>
      <p className="subtitle">Frequently asked questions and resources</p>

      <section className="help-section">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div key={index} className="faq-item">
              <button
                className="faq-question"
                onClick={() => toggleFAQ(index)}
              >
                <span>{faq.question}</span>
                <ChevronDown 
                  size={20} 
                  className={`faq-icon ${openFAQ === index ? 'open' : ''}`}
                />
              </button>
              {openFAQ === index && (
                <div className="faq-answer">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="help-section">
        <h2>Platform Overview</h2>
        <div className="overview-cards">
          <div className="card">
            <h3>  Home</h3>
            <p>Introduction to the PCD AI Detection System and its capabilities</p>
          </div>
          <div className="card">
            <h3>  About</h3>
            <p>Learn about PCD, how it differs from asthma, and why early detection matters</p>
          </div>
          <div className="card">
            <h3>  Check Symptoms</h3>
            <p>Use our AI symptom checker to assess your PCD risk based on clinical features</p>
          </div>
          <div className="card">
            <h3>  Insights</h3>
            <p>Understand how our AI makes predictions and the importance of each feature</p>
          </div>
          <div className="card">
            <h3>  Report</h3>
            <p>Generate a professional PDF report to share with your healthcare provider</p>
          </div>
          <div className="card">
            <h3>  Help</h3>
            <p>Get answers to common questions and find additional resources</p>
          </div>
        </div>
      </section>

      <section className="help-section contact">
        <h2>Contact & Support</h2>
        <div className="contact-info">
          <div className="contact-card">
            <Mail size={40} />
            <h3>Email Support</h3>
            <p>For questions or feedback:</p>
            <a href="mailto:support@pcdai.com">support@pcdai.com</a>
          </div>
          <div className="contact-card">
            <Phone size={40} />
            <h3>Help Line</h3>
            <p>Available during business hours:</p>
            <a href="tel:+1-800-PCD-INFO">1-800-PCD-INFO</a>
          </div>
        </div>
      </section>

      <section className="help-section disclaimer">
        <h2>Medical Disclaimer</h2>
        <div className="card warning">
          <p>
            <strong className="disclaimer-title">  Important Legal Notice:</strong>
          </p>
          <p>
            This AI-based system is provided as a diagnostic decision support tool for educational and informational purposes only. It is not intended to replace professional medical advice, diagnosis, or treatment. Always seek the advice of a qualified healthcare professional with any questions you may have regarding a medical condition.
          </p>
          <p>
            The creators and operators of this system make no warranties, express or implied, regarding the accuracy, completeness, or usefulness of the information provided. Use of this system is entirely at your own risk. In no event shall the developers be liable for any damages arising out of or related to the use of this system.
          </p>
          <p>
            By using this system, you agree to these terms and acknowledge that you understand the limitations and disclaimers herein.
          </p>
        </div>
      </section>

      <section className="help-section resources">
        <h2>Additional Resources</h2>
        <div className="resources-grid">
          <a href="https://www.pcdsupport.org" target="_blank" rel="noopener noreferrer" className="resource-card">
            <h3>PCD Support Organization</h3>
            <p>Global nonprofit dedicated to supporting those with PCD</p>
          </a>
          <a href="https://rarediseases.info.nih.gov" target="_blank" rel="noopener noreferrer" className="resource-card">
            <h3>NIH Rare Diseases</h3>
            <p>National Institutes of Health rare disease information</p>
          </a>
          <div className="resource-card">
            <h3>Medical Research</h3>
            <p>Published studies on PCD pathophysiology and diagnosis available through PubMed</p>
          </div>
        </div>
      </section>
    </div>
  )
}
