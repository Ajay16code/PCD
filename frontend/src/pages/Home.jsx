import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Activity, Brain, ChevronLeft, ChevronRight, ShieldCheck, FlaskConical, ScanEye } from 'lucide-react'
import '../styles/Pages.css'

export default function Home() {
  const navigate = useNavigate()
  const slides = [
    {
      title: 'AI-Based PCD Detection System',
      subtitle: "Detect Primary Ciliary Dyskinesia before it's misdiagnosed as asthma",
      actionLabel: 'Start Diagnosis Now',
      actionPath: '/predict',
      badge: 'Clinical Decision Support',
      icon: ScanEye,
      tone: 'tone-blue',
    },
    {
      title: 'Capture Symptoms With Confidence',
      subtitle: 'Evidence-backed risk scoring designed for early respiratory screening',
      actionLabel: 'Check Symptoms',
      actionPath: '/predict',
      badge: 'Structured Screening',
      icon: FlaskConical,
      tone: 'tone-emerald',
    },
    {
      title: 'Secure Reporting For Care Teams',
      subtitle: 'Share assessment summaries and support doctor-ready follow-up decisions',
      actionLabel: 'View Reports',
      actionPath: '/report',
      badge: 'Privacy Focused',
      icon: ShieldCheck,
      tone: 'tone-amber',
    },
  ]
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length)
    }, 4500)

    return () => clearInterval(timer)
  }, [slides.length])

  const goPrev = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const goNext = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length)
  }

  return (
    <div className="page home-page">
      <section className="hero">
        <div className={`hero-stage ${slides[activeSlide].tone}`}>
          {slides.map((slide, index) => {
            const Icon = slide.icon
            const isActive = index === activeSlide

            return (
              <article key={slide.title} className={`hero-slide ${isActive ? 'active' : ''}`} aria-hidden={!isActive}>
                <div className="hero-content">
                  <span className="hero-badge">{slide.badge}</span>
                  <h1>{slide.title}</h1>
                  <p>{slide.subtitle}</p>
                  <button className="btn btn-primary" onClick={() => navigate(slide.actionPath)}>
                    {slide.actionLabel}
                  </button>
                </div>

                <div className="hero-visual" aria-hidden="true">
                  <div className="hero-icon-wrap">
                    <Icon size={42} />
                  </div>
                  <div className="hero-metric">
                    <h3>Fast Assessment</h3>
                    <strong>&lt; 30 sec</strong>
                  </div>
                  <div className="hero-metric">
                    <h3>Signal Quality</h3>
                    <strong>High</strong>
                  </div>
                </div>
              </article>
            )
          })}

          <button className="hero-control hero-control-left" onClick={goPrev} aria-label="Previous slide">
            <ChevronLeft size={18} />
          </button>
          <button className="hero-control hero-control-right" onClick={goNext} aria-label="Next slide">
            <ChevronRight size={18} />
          </button>

          <div className="hero-dots">
            {slides.map((slide, index) => (
              <button
                key={slide.title}
                className={`hero-dot ${activeSlide === index ? 'active' : ''}`}
                onClick={() => setActiveSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="features">
        <h2>Why Our System?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <Brain size={40} />
            <h3>AI-Powered</h3>
            <p>Machine learning models trained on medical data for accurate predictions</p>
          </div>
          <div className="feature-card">
            <Heart size={40} />
            <h3>Patient-Centric</h3>
            <p>Easy-to-use interface for patients and healthcare professionals</p>
          </div>
          <div className="feature-card">
            <Activity size={40} />
            <h3>Evidence-Based</h3>
            <p>Backed by clinical research and medical insights</p>
          </div>
        </div>
      </section>

      <section className="cta">
        <h2>Ready to Get Started?</h2>
        <p>Learn about PCD and check your symptoms with our AI diagnostic tool</p>
        <div className="cta-buttons">
          <button className="btn btn-primary" onClick={() => navigate('/about')}>
            Learn About PCD
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/predict')}>
            Check Symptoms
          </button>
        </div>
      </section>
    </div>
  )
}
