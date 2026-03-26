import { useMemo, useState } from 'react'
import { Download, FileText } from 'lucide-react'
import jsPDF from 'jspdf'
import { downloadHistoryCsv, getAssessmentHistory } from '../utils/assessmentHistory'
import '../styles/Pages.css'

export default function Report() {
  const [history] = useState(() => getAssessmentHistory())
  const saved = useMemo(() => {
    const raw = localStorage.getItem('pcd_latest_assessment')
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }, [])

  const [reportData, setReportData] = useState(() => ({
    patientName: saved?.form?.patient_name || '',
    patientAge: saved?.form?.age || '',
    patientEmail: '',
    gender: saved?.form?.gender || 'Prefer not to say',
    height_cm: saved?.form?.height_cm || 170,
    weight_kg: saved?.form?.weight_kg || 65,
    symptoms: {
      cough: saved?.form?.cough ?? 1,
      sinus_infection: saved?.form?.sinus_infection ?? 1,
      ear_infection: saved?.form?.ear_infection ?? 1,
      asthma_response: saved?.form?.asthma_response ?? 0,
      nitric_oxide: saved?.form?.nitric_oxide ?? 0.2,
      exercise_days: saved?.form?.exercise_days ?? 3,
      bmi: saved?.form?.bmi ?? 22.5,
    },
    prediction: {
      pcd_probability: saved?.result?.pcd_probability ?? 0.75,
      asthma_probability: saved?.result?.asthma_probability ?? 0.25,
      risk_level: saved?.result?.risk_level ?? 'high',
      recommendation: saved?.result?.recommendation ?? 'High risk of PCD. Recommend specialist follow-up.',
      bmi_category: saved?.result?.bmi_category ?? 'normal',
      exercise_feedback: saved?.result?.exercise_feedback ?? 'Maintain regular weekly exercise.',
      key_factors: saved?.result?.key_factors ?? [],
    },
    assessmentDate: saved?.assessed_at
      ? new Date(saved.assessed_at).toLocaleDateString()
      : new Date().toLocaleDateString(),
  }))

  const handleInputChange = (e) => {
    const { name, value } = e.target
    const numericFields = new Set(['patientAge', 'height_cm', 'weight_kg'])
    setReportData(prev => ({
      ...prev,
      [name]: numericFields.has(name) ? Number(value) : value
    }))
  }

  const handleSymptomChange = (e) => {
    const { name, value } = e.target
    setReportData(prev => ({
      ...prev,
      symptoms: {
        ...prev.symptoms,
        [name]: Number(value)
      }
    }))
  }

  const bmiValue = useMemo(() => {
    const hMeters = Number(reportData.height_cm) / 100
    const weight = Number(reportData.weight_kg)
    if (!hMeters || hMeters <= 0) return 0
    return weight / (hMeters * hMeters)
  }, [reportData.height_cm, reportData.weight_kg])

  const downloadPDF = () => {
    const pdf = new jsPDF()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const pageWidth = pdf.internal.pageSize.getWidth()
    let yPosition = 20

    // Header
    pdf.setFillColor(30, 90, 180)
    pdf.rect(0, 0, pageWidth, 46, 'F')
    pdf.setTextColor(255, 255, 255)
    pdf.setFontSize(20)
    pdf.text('PCD AI CLINICAL DECISION SUPPORT', pageWidth / 2, 20, { align: 'center' })
    pdf.setFontSize(10)
    pdf.text('Demo Hospital Respiratory Unit | Viva Evaluation Copy', pageWidth / 2, 30, { align: 'center' })
    pdf.setFontSize(9)
    pdf.text(`Report ID: PCD-${Date.now()}`, pageWidth / 2, 38, { align: 'center' })

    pdf.setTextColor(0, 0, 0)
    pdf.setFontSize(10)
    yPosition = 56

    // Patient Information
    pdf.setFontSize(12)
    pdf.setFont(undefined, 'bold')
    pdf.text('PATIENT INFORMATION', 20, yPosition)
    yPosition += 10

    pdf.setFont(undefined, 'normal')
    pdf.setFontSize(10)
    if (reportData.patientName) {
      pdf.text(`Name: ${reportData.patientName}`, 20, yPosition)
      yPosition += 7
    }
    if (reportData.patientAge) {
      pdf.text(`Age: ${reportData.patientAge}`, 20, yPosition)
      yPosition += 7
    }
    pdf.text(`Gender: ${reportData.gender}`, 20, yPosition)
    yPosition += 7
    if (reportData.patientEmail) {
      pdf.text(`Email: ${reportData.patientEmail}`, 20, yPosition)
      yPosition += 7
    }
    pdf.text(`Height: ${reportData.height_cm} cm`, 20, yPosition)
    yPosition += 7
    pdf.text(`Weight: ${reportData.weight_kg} kg`, 20, yPosition)
    yPosition += 7
    pdf.text(`BMI: ${bmiValue.toFixed(1)} (${reportData.prediction.bmi_category})`, 20, yPosition)
    yPosition += 7
    pdf.text(`Assessment Date: ${reportData.assessmentDate}`, 20, yPosition)
    yPosition += 15

    // Assessment Results
    pdf.setFont(undefined, 'bold')
    pdf.setFontSize(12)
    pdf.text('ASSESSMENT RESULTS', 20, yPosition)
    yPosition += 10

    pdf.setFont(undefined, 'normal')
    pdf.setFontSize(10)

    // Risk Assessment
    const riskColor = reportData.prediction.risk_level === 'high' 
      ? [220, 38, 38] 
      : reportData.prediction.risk_level === 'moderate' 
      ? [245, 158, 11] 
      : [16, 185, 129]

    pdf.setTextColor(...riskColor)
    pdf.setFont(undefined, 'bold')
    pdf.text(`Risk Level: ${reportData.prediction.risk_level.toUpperCase()}`, 20, yPosition)
    yPosition += 7

    pdf.setTextColor(0, 0, 0)
    pdf.setFont(undefined, 'normal')
    pdf.text(`PCD Probability: ${(reportData.prediction.pcd_probability * 100).toFixed(1)}%`, 20, yPosition)
    yPosition += 7
    pdf.text(`Asthma Probability: ${(reportData.prediction.asthma_probability * 100).toFixed(1)}%`, 20, yPosition)
    yPosition += 15

    // Symptom Summary
    pdf.setFont(undefined, 'bold')
    pdf.setFontSize(12)
    pdf.text('SYMPTOM SUMMARY', 20, yPosition)
    yPosition += 10

    pdf.setFont(undefined, 'normal')
    pdf.setFontSize(10)
    const symptoms = [
      ['Chronic Cough', reportData.symptoms.cough ? 'Yes' : 'No'],
      ['Frequent Sinus Infection', reportData.symptoms.sinus_infection ? 'Yes' : 'No'],
      ['Frequent Ear Infection', reportData.symptoms.ear_infection ? 'Yes' : 'No'],
      ['Responds to Asthma Treatment', reportData.symptoms.asthma_response ? 'Yes' : 'No'],
      ['Nitric Oxide Level', `${(reportData.symptoms.nitric_oxide * 200).toFixed(0)} ppb`],
      ['Exercise Days / Week', String(reportData.symptoms.exercise_days)],
    ]

    symptoms.forEach(([label, value]) => {
      if (yPosition > pageHeight - 30) {
        pdf.addPage()
        yPosition = 20
      }
      pdf.text(`${label}: ${value}`, 20, yPosition)
      yPosition += 7
    })

    yPosition += 5

    // Recommendation
    pdf.setFont(undefined, 'bold')
    pdf.setFontSize(12)
    pdf.text('RECOMMENDATION', 20, yPosition)
    yPosition += 10

    pdf.setFont(undefined, 'normal')
    pdf.setFontSize(10)
    const recommendationText = pdf.splitTextToSize(reportData.prediction.recommendation, 170)
    pdf.text(recommendationText, 20, yPosition)
    yPosition += recommendationText.length * 7 + 10

    if (reportData.prediction.key_factors?.length) {
      pdf.setFont(undefined, 'bold')
      pdf.setFontSize(12)
      pdf.text('KEY FACTORS', 20, yPosition)
      yPosition += 10

      pdf.setFont(undefined, 'normal')
      pdf.setFontSize(10)
      reportData.prediction.key_factors.forEach((item) => {
        if (yPosition > pageHeight - 25) {
          pdf.addPage()
          yPosition = 20
        }
        pdf.text(`- ${item}`, 20, yPosition)
        yPosition += 7
      })
      yPosition += 5
    }

    // Disclaimer
    if (yPosition > pageHeight - 40) {
      pdf.addPage()
      yPosition = 20
    }

    pdf.setFont(undefined, 'bold')
    pdf.setFontSize(10)
    pdf.setTextColor(200, 0, 0)
    pdf.text('IMPORTANT DISCLAIMER', 20, yPosition)
    yPosition += 7

    pdf.setFont(undefined, 'normal')
    pdf.setFontSize(8)
    pdf.setTextColor(0, 0, 0)
    const disclaimerText = pdf.splitTextToSize(
      'This report is generated by an AI-powered decision support system and should not be considered as a medical diagnosis. ' +
      'The results are based on the symptoms provided and statistical patterns. ' +
      'Always consult with qualified healthcare professionals for proper medical evaluation and diagnosis. ' +
      'PCD diagnosis requires comprehensive clinical evaluation including nasal nitric oxide testing, ' +
      'high-speed video microscopy analysis, and genetic testing.',
      170
    )
    pdf.text(disclaimerText, 20, yPosition)

    // Footer
    pdf.setFontSize(8)
    pdf.setTextColor(100, 100, 100)
    pdf.text('Generated by PCD AI Detection System', pageWidth / 2, pageHeight - 10, { align: 'center' })

    pdf.save(`PCD_Assessment_${reportData.assessmentDate.replace(/\//g, '-')}.pdf`)
  }

  return (
    <div className="page report-page">
      <h1>Generate Clinical Report</h1>
      <p className="subtitle">Create a document to share with your healthcare provider</p>

      <div className="report-container">
        <div className="form-section card">
          <h2>Patient Information</h2>
          <form>
            <div className="form-group">
              <label>Full Name (Optional)</label>
              <input
                type="text"
                name="patientName"
                value={reportData.patientName}
                onChange={handleInputChange}
                placeholder="Your full name"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Age (Optional)</label>
                <input
                  type="number"
                  name="patientAge"
                  value={reportData.patientAge}
                  onChange={handleInputChange}
                  placeholder="Age"
                />
              </div>

              <div className="form-group">
                <label>Gender</label>
                <select name="gender" value={reportData.gender} onChange={handleInputChange}>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div className="form-group">
                <label>Email (Optional)</label>
                <input
                  type="email"
                  name="patientEmail"
                  value={reportData.patientEmail}
                  onChange={handleInputChange}
                  placeholder="your@email.com"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Height (cm)</label>
                <input
                  type="number"
                  name="height_cm"
                  min="80"
                  max="250"
                  value={reportData.height_cm}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  name="weight_kg"
                  min="15"
                  max="350"
                  value={reportData.weight_kg}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <p><strong>Live BMI:</strong> {bmiValue.toFixed(1)}</p>
          </form>
        </div>

        <div className="symptoms-section card">
          <h2>Symptoms Recap</h2>
          <div className="symptoms-grid">
            <div className="symptom-item">
              <label>Chronic Cough</label>
              <select name="cough" value={reportData.symptoms.cough} onChange={handleSymptomChange}>
                <option value={1}>Yes</option>
                <option value={0}>No</option>
              </select>
            </div>
            <div className="symptom-item">
              <label>Sinus Infection</label>
              <select name="sinus_infection" value={reportData.symptoms.sinus_infection} onChange={handleSymptomChange}>
                <option value={1}>Yes</option>
                <option value={0}>No</option>
              </select>
            </div>
            <div className="symptom-item">
              <label>Ear Infection</label>
              <select name="ear_infection" value={reportData.symptoms.ear_infection} onChange={handleSymptomChange}>
                <option value={1}>Yes</option>
                <option value={0}>No</option>
              </select>
            </div>
            <div className="symptom-item">
              <label>Asthma Response</label>
              <select name="asthma_response" value={reportData.symptoms.asthma_response} onChange={handleSymptomChange}>
                <option value={1}>Yes</option>
                <option value={0}>No</option>
              </select>
            </div>
            <div className="symptom-item">
              <label>Nitric Oxide Level</label>
              <input
                type="number"
                name="nitric_oxide"
                min="0"
                max="1"
                step="0.01"
                value={reportData.symptoms.nitric_oxide}
                onChange={handleSymptomChange}
              />
            </div>
            <div className="symptom-item">
              <label>Exercise Days / Week</label>
              <select name="exercise_days" value={reportData.symptoms.exercise_days} onChange={handleSymptomChange}>
                <option value={0}>0</option>
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
                <option value={4}>4</option>
                <option value={5}>5</option>
                <option value={6}>6</option>
                <option value={7}>7</option>
              </select>
            </div>
          </div>
        </div>

        <div className="result-preview card">
          <h2>Assessment Summary</h2>
          <div className="result-display">
            <div className="result-item">
              <span className="label">Risk Level:</span>
              <span className={`badge badge-${reportData.prediction.risk_level}`}>
                {reportData.prediction.risk_level.toUpperCase()}
              </span>
            </div>
            <div className="result-item">
              <span className="label">PCD Probability:</span>
              <span className="value">{(reportData.prediction.pcd_probability * 100).toFixed(1)}%</span>
            </div>
            <div className="result-item">
              <span className="label">Recommendation:</span>
              <p>{reportData.prediction.recommendation}</p>
            </div>
            <div className="result-item">
              <span className="label">BMI Category:</span>
              <span className="value">{reportData.prediction.bmi_category}</span>
            </div>
            <div className="result-item">
              <span className="label">Exercise Feedback:</span>
              <p>{reportData.prediction.exercise_feedback}</p>
            </div>
            {reportData.prediction.key_factors?.length > 0 && (
              <div className="result-item">
                <span className="label">Key Factors:</span>
                <ul>
                  {reportData.prediction.key_factors.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <button className="btn btn-primary download-btn" onClick={downloadPDF}>
          <Download size={20} /> Download PDF Report
        </button>

        <button
          className="btn btn-secondary download-btn"
          onClick={() => downloadHistoryCsv(history, 'pcd_report_history.csv')}
        >
          <Download size={20} /> Export Full History CSV
        </button>

        <div className="history-table-wrap card">
          <h2>Saved Patient History</h2>
          <div className="history-scroll">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>BMI</th>
                  <th>Exercise</th>
                  <th>PCD %</th>
                  <th>Risk</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>{new Date(item.assessed_at).toLocaleString()}</td>
                    <td>{item.form?.patient_name || '-'}</td>
                    <td>{item.form?.age ?? '-'}</td>
                    <td>{Number(item.form?.bmi || 0).toFixed(1)}</td>
                    <td>{item.form?.exercise_days ?? '-'}</td>
                    <td>{(Number(item.result?.pcd_probability || 0) * 100).toFixed(1)}%</td>
                    <td>
                      <span className={`badge badge-${item.result?.risk_level || 'low'}`}>
                        {(item.result?.risk_level || 'low').toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 20 }}>
                      No history found yet. Submit from Check Symptoms to build records.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="info-box">
          <FileText size={20} />
          <h3>What's in the Report?</h3>
          <ul>
            <li>Patient demographic information</li>
            <li>Detailed symptom analysis</li>
            <li>AI-based risk assessment results</li>
            <li>Clinical recommendations</li>
            <li>Important medical disclaimers</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
